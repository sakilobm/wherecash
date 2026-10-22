# 12. Domain Models, Data Boundaries & Invariants

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Core Concept:** Domain-Driven Design (DDD) Boundaries · Immutable State Commands · Fixed-Point Integer Cents Arithmetic  
> **Scope:** Financial Domains, Entity Invariants, Cross-Domain Orchestration, Aggregate Roots

---

## 1. Domain Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    ACCOUNT ||--o{ TRANSACTION : "records"
    CATEGORY ||--o{ TRANSACTION : "classifies"
    CATEGORY ||--o{ BUDGET : "governs"
    ACCOUNT ||--o{ LOAN : "funds_repayment"
    LOAN ||--o{ TRANSACTION : "generates_installments"
    LEDGER_ENTRY ||--o{ PARTIAL_RETURN : "tracks"
    ACCOUNT ||--o{ PLANNED_PAYMENT : "disburses"

    ACCOUNT {
        string id PK
        string name
        string type "BANK | CASH | CREDIT_CARD | SAVINGS | INVESTMENT"
        int balanceCents "Stored as Integer Cents"
        string currency "ISO 4217 (USD, INR, EUR)"
        string color
        string icon
        boolean isPrimary
        datetime createdAt
    }

    TRANSACTION {
        string id PK
        string accountId FK
        string toAccountId FK "Nullable (for transfers)"
        string categoryId FK
        int amountCents "Always Positive Integer"
        string type "INCOME | EXPENSE | TRANSFER"
        string source "STANDARD | LOAN | LEDGER | BILL"
        datetime date
        string note
        datetime createdAt
    }

    CATEGORY {
        string id PK
        string name
        string icon "Ionicons outline symbol"
        string color "Hex code"
        string type "EXPENSE | INCOME"
        boolean isSystem
    }

    BUDGET {
        string id PK
        string categoryId FK
        int limitCents "Monthly limit in cents"
        string period "MONTHLY | WEEKLY | YEARLY"
        datetime createdAt
    }

    PLANNED_PAYMENT {
        string id PK
        string title
        int amountCents
        string categoryId FK
        date dueDate
        string status "UPCOMING | OVERDUE | SETTLED"
        boolean isRecurring
        string recurringInterval "WEEKLY | MONTHLY | YEARLY"
        datetime settledAt
    }

    LOAN {
        string id PK
        string name
        string counterparty
        string type "BORROWED | LENT"
        int principalCents
        int amountPaidCents
        float interestRate "Annual percentage"
        date startDate
        date nextPaymentDate
        int emiCents
        int totalPayments
        int completedPayments
        string linkedAccountId FK
    }

    LEDGER_ENTRY {
        string id PK
        string personName
        string personPhone
        string direction "OWED_TO_ME | I_OWE"
        int totalAmountCents
        int amountReturnedCents
        date date
        date dueDate
        string status "ACTIVE | SETTLED | OVERDUE"
    }

    PARTIAL_RETURN {
        string id PK
        string ledgerEntryId FK
        int amountCents
        date date
        string note
    }
```

---

## 2. Domain Entities & Invariants

### 2.1 The Financial Precision Law
* **Rule**: All currency properties (`balanceCents`, `amountCents`, `limitCents`, `emiCents`, `totalAmountCents`) MUST be represented as **integer cents**.
* **Invariant**: `amountCents >= 0` for all transactions. Directionality is defined strictly by the `type` enum (`INCOME`, `EXPENSE`, `TRANSFER`), never by negative numbers.
* **Math Standard**:
  ```typescript
  // $124.50 + $0.25
  const sumCents = addCents(12450, 25); // 12475 ($124.75)
  ```

---

### 2.2 Account Domain (`src/features/accounts/`)
* **Aggregate Root**: `Account`
* **Invariants**:
  1. An account name must be non-empty and unique within active accounts.
  2. Exactly **one** account can be designated as `isPrimary = true` at any given time. Selecting a new primary account automatically demotes the previous primary.
  3. Deleting an account with associated transactions must require explicit user confirmation to either cascade-delete or reassign orphaned transactions.

---

### 2.3 Transaction Domain (`src/features/transactions/`)
* **Aggregate Root**: `Transaction`
* **Invariants**:
  1. For `type === 'TRANSFER'`, both `accountId` (source) and `toAccountId` (destination) must be present and distinct (`accountId !== toAccountId`).
  2. A transaction record is immutable once committed; updates produce an atomic balance adjustment on the parent account.
  3. Every transaction must be linked to a valid `categoryId`.

---

### 2.4 Budget & Planned Payments Domain (`src/features/budget/`)
* **Aggregate Root**: `Budget` / `PlannedPayment`
* **Invariants**:
  1. A category can have at most one active budget limit per budgeting period.
  2. Marking a `PlannedPayment` as `SETTLED`:
     - Creates a corresponding `Transaction` in the transaction store.
     - Decrements the balance in the designated account.
     - Advances the `dueDate` by the `recurringInterval` if `isRecurring === true`.

---

### 2.5 Loans & Debts Domain (`src/features/ledger/`)
* **Aggregate Root**: `Loan` and `LedgerEntry`
* **Invariants**:
  1. **Loan Installment Repayment**:
     - `amountPaidCents` cannot exceed `principalCents + totalInterestCents`.
     - When `completedPayments === totalPayments`, status automatically shifts to `SETTLED`.
     - Recording an installment generates a `Transaction` (`source: 'loan'`) and deducts funds from `linkedAccountId`.
  2. **Hand-to-Hand Ledger**:
     - `amountReturnedCents` is calculated as the sum of all associated `PartialReturn.amountCents`.
     - When `amountReturnedCents >= totalAmountCents`, the ledger entry transitions to `SETTLED`.

---

## 3. Cross-Domain Data Orchestration

```mermaid
graph TD
    classDef hook fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#fff;
    classDef store fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#fff;
    classDef service fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff;

    Trigger["User Records Loan Repayment"]
    Hook["useLoans() Headless Hook"]:::hook
    LoansStore["loansStore.ts"]:::store
    TxStore["transactionStore.ts"]:::store
    AccStore["accountStore.ts"]:::store
    NotifSvc["notificationService.ts"]:::service

    Trigger --> Hook
    Hook -->|1. Increment installment & update dates| LoansStore
    Hook -->|2. Generate transaction (source: 'loan')| TxStore
    Hook -->|3. Deduct EMI from account| AccStore
    Hook -->|4. Reschedule next month alarm| NotifSvc
```

### Safety & Rollback Guarantee
If an error occurs during step 2 or 3, the orchestrating hook triggers an immediate compensation transaction, rolling back `loansStore` to its prior state and notifying the user via the unified `AppError` alert modal.
