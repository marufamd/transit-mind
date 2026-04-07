import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COLORS = {
  surface: '#1f0f0d',
  primaryContainer: '#DA251D',
  onSurface: '#fcdbd6',
  onSurfaceVariant: '#e6bdb7',
};

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Live Map Rendering...</Text>
      <Text style={styles.subtext}>Pulse Indicator will appear here</Text>
      <View style={styles.pulseDot} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  subtext: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    marginTop: 8,
  },
  pulseDot: {
    marginTop: 30,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#9dcaff', // tertiary
    shadowColor: '#9dcaff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  }
});
