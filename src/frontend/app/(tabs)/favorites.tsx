import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COLORS = {
  surface: '#1f0f0d',
  onSurface: '#fcdbd6',
  onSurfaceVariant: '#e6bdb7',
};

export default function FavoritesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Saved Favorites</Text>
      <Text style={styles.subtext}>Your starred routes and stops</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  text: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.onSurface,
    marginBottom: 8,
  },
  subtext: {
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
  },
});
