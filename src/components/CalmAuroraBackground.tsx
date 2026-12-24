/**
 * @file CalmAuroraBackground.tsx
 * @architecture Presentation Layer — Atomic Background Component
 * @description Reusable calm ambient LinearGradient + soft edgeless SVG
 *   RadialGradient aurora glows matching the Home dashboard feel.
 *   Uses a unique `idPrefix` per screen so mounted tabs (lazy: false)
 *   never collide on SVG gradient IDs.
 */

import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '@hooks/useTheme';

interface CalmAuroraBackgroundProps {
  /** Unique prefix for SVG gradient IDs (prevents collisions across mounted tabs) */
  idPrefix: string;
  /** Add mild corner glows behind a top hero card (e.g. ProfileHero) */
  showHeroGlows?: boolean;
}

export const CalmAuroraBackground = memo(function CalmAuroraBackground({
  idPrefix,
  showHeroGlows = false,
}: CalmAuroraBackgroundProps) {
  const { colors, isDark } = useTheme();
  const midId = `${idPrefix}_glowMid`;
  const bottomId = `${idPrefix}_glowBottom`;
  const heroTLId = `${idPrefix}_glowHeroTL`;
  const heroBRId = `${idPrefix}_glowHeroBR`;

  return (
    <>
      <LinearGradient
        colors={
          isDark
            ? ['#151232', '#0D1224', colors.background.primary]
            : ['#EAE6FF', '#F3F4FD', colors.background.primary]
        }
        locations={[0, 0.35, 0.65]}
        style={s.ambientBg}
        pointerEvents="none"
      />
      <View pointerEvents="none" style={s.auroraOverlay}>
        <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id={midId} cx="85%" cy="46%" r="52%">
              <Stop
                offset="0%"
                stopColor={isDark ? '#6C63FF' : '#8B7BFF'}
                stopOpacity={isDark ? 0.20 : 0.16}
              />
              <Stop
                offset="45%"
                stopColor={isDark ? '#6C63FF' : '#A78BFA'}
                stopOpacity={isDark ? 0.08 : 0.07}
              />
              <Stop
                offset="100%"
                stopColor={isDark ? '#6C63FF' : '#A78BFA'}
                stopOpacity={0}
              />
            </RadialGradient>
            <RadialGradient id={bottomId} cx="12%" cy="82%" r="55%">
              <Stop
                offset="0%"
                stopColor={isDark ? '#38BDF8' : '#7DD3FC'}
                stopOpacity={isDark ? 0.16 : 0.18}
              />
              <Stop
                offset="45%"
                stopColor={isDark ? '#38BDF8' : '#BAE6FD'}
                stopOpacity={isDark ? 0.06 : 0.07}
              />
              <Stop
                offset="100%"
                stopColor={isDark ? '#38BDF8' : '#BAE6FD'}
                stopOpacity={0}
              />
            </RadialGradient>
            {showHeroGlows && (
              <>
                <RadialGradient id={heroTLId} cx="14%" cy="13%" r="36%">
                  <Stop
                    offset="0%"
                    stopColor={isDark ? '#A78BFA' : '#7C5CFF'}
                    stopOpacity={isDark ? 0.16 : 0.12}
                  />
                  <Stop
                    offset="50%"
                    stopColor={isDark ? '#A78BFA' : '#7C5CFF'}
                    stopOpacity={isDark ? 0.06 : 0.05}
                  />
                  <Stop
                    offset="100%"
                    stopColor={isDark ? '#A78BFA' : '#7C5CFF'}
                    stopOpacity={0}
                  />
                </RadialGradient>
                <RadialGradient id={heroBRId} cx="88%" cy="29%" r="34%">
                  <Stop
                    offset="0%"
                    stopColor="#38BDF8"
                    stopOpacity={isDark ? 0.14 : 0.13}
                  />
                  <Stop
                    offset="50%"
                    stopColor="#38BDF8"
                    stopOpacity={isDark ? 0.05 : 0.05}
                  />
                  <Stop
                    offset="100%"
                    stopColor="#38BDF8"
                    stopOpacity={0}
                  />
                </RadialGradient>
              </>
            )}
          </Defs>
          <Rect x="0" y="0" width="400" height="800" fill={`url(#${midId})`} />
          <Rect x="0" y="0" width="400" height="800" fill={`url(#${bottomId})`} />
          {showHeroGlows && (
            <>
              <Rect x="0" y="0" width="400" height="800" fill={`url(#${heroTLId})`} />
              <Rect x="0" y="0" width="400" height="800" fill={`url(#${heroBRId})`} />
            </>
          )}
        </Svg>
      </View>
    </>
  );
});

const s = StyleSheet.create({
  ambientBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 460,
  },
  auroraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
