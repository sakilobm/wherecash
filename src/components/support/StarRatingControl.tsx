/**
 * @file StarRatingControl.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Interactive 5-star rating selector with spring bounce feedback
 *   on the native Reanimated UI thread.
 */

import React, { memo, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '@hooks/useTheme';
import { Spacing } from '@constants/index';

interface StarButtonProps {
  index: number;
  filled: boolean;
  activeColor: string;
  inactiveColor: string;
  onPress: (stars: number) => void;
}

const StarButton = memo(function StarButton({
  index,
  filled,
  activeColor,
  inactiveColor,
  onPress,
}: StarButtonProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (filled) {
      scale.value = withSequence(
        withSpring(1.24, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 260 })
      );
    }
  }, [filled]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={() => onPress(index)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={`Rate ${index} out of 5 stars`}
      style={s.starHit}
    >
      <Animated.View style={animStyle}>
        <Ionicons
          name={filled ? 'star' : 'star-outline'}
          size={40}
          color={filled ? activeColor : inactiveColor}
        />
      </Animated.View>
    </Pressable>
  );
});

interface StarRatingControlProps {
  rating: number;
  onSelect: (stars: number) => void;
  activeColor?: string;
}

export const StarRatingControl = memo(function StarRatingControl({
  rating,
  onSelect,
  activeColor = '#F59E0B',
}: StarRatingControlProps) {
  const { isDark } = useTheme();
  const inactiveColor = isDark
    ? 'rgba(255,255,255,0.22)'
    : 'rgba(15,23,42,0.16)';

  return (
    <View style={s.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarButton
          key={star}
          index={star}
          filled={star <= rating}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
          onPress={onSelect}
        />
      ))}
    </View>
  );
});

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing['1'] + 2,
  },
  starHit: {
    padding: 4,
  },
});
