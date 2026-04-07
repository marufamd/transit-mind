import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES, RADIUS, FONTS } from '../constants/theme';

interface StatusPillProps {
  status: 'delayed' | 'on-time';
  label?: string;
}

export function StatusPill({ status, label }: StatusPillProps) {
  const isDelayed = status === 'delayed';
  const displayLabel = label || (isDelayed ? 'Delayed' : 'On-Time');
  
  const containerStyle = {
    backgroundColor: isDelayed ? COLORS.errorContainer : COLORS.tertiaryContainer,
  };
  
  const textStyle = {
    color: isDelayed ? COLORS.onErrorContainer : COLORS.onTertiaryContainer,
  };

  return (
    <View style={[styles.pill, containerStyle]}>
      <Text style={[styles.text, textStyle]}>{displayLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: RADIUS.full,
  },
  text: {
    ...FONTS.bodyLg,
    fontWeight: '700',
  },
});
