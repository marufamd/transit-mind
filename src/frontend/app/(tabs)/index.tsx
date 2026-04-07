import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

// "The Kinetic Pulse" Design System
const COLORS = {
  surface: '#1f0f0d',
  surfaceContainerLow: '#281715',
  surfaceContainer: '#2d1b19',
  surfaceContainerHighest: '#44302d',
  primaryContainer: '#DA251D',
  onPrimaryContainer: '#ffffff',
  onSurface: '#fcdbd6',
  onSurfaceVariant: '#e6bdb7',
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',
  tertiaryContainer: '#0074c0',
  onTertiaryContainer: '#cce5ff',
};

// Replace with actual backend IP when running on device, or use 10.0.2.2 for Android emulator
const API_URL = 'http://127.0.0.1:8000';

interface Route {
  id: string;
  name: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRoutes = async () => {
    try {
      // In production, fetch from FastAPI backend
      const response = await axios.get(`${API_URL}/routes`);
      setRoutes(response.data.routes || []);
    } catch (error) {
      console.log('Using fallback routes due to error fetching from backend:', error);
      // Fallback data if backend is not running
      setRoutes([
        { id: '1', name: 'Yonge-University Line' },
        { id: '2', name: 'Bloor-Danforth Line' },
        { id: '501', name: 'Queen Streetcar' },
        { id: '504', name: 'King Streetcar' },
        { id: '29', name: 'Dufferin Bus' },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRoutes();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primaryContainer} />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Good Morning</Text>
          <Text style={styles.displayLg}>TransitMind</Text>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.primaryContainer} />
          <Text style={styles.searchPlaceholder}>Where to?</Text>
        </View>

        <Text style={styles.sectionTitle}>Active Routes</Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primaryContainer} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.listContainer}>
            {routes.map((route, index) => (
              <TouchableOpacity
                key={route.id}
                style={[
                  styles.routeCard,
                  index % 2 === 1 && styles.routeCardZebra
                ]}
                onPress={() => router.push(`/route/${route.id}`)}
              >
                <View style={styles.routeHeader}>
                  <View style={styles.routeBadge}>
                    <Text style={styles.routeBadgeText}>{route.id}</Text>
                  </View>
                  <Text style={styles.routeName}>{route.name}</Text>
                </View>
                
                {/* Example of "Nested" sub-elements */}
                <View style={styles.routeDetailsRecessed}>
                  <Ionicons name="time-outline" size={16} color={COLORS.onSurfaceVariant} />
                  <Text style={styles.routeMetadata}>Live Predictions Available</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContent: {
    paddingTop: 80, // Safe area + padding
    paddingHorizontal: 24,
    paddingBottom: 120, // Tab bar clearance
  },
  header: {
    marginBottom: 32,
  },
  greeting: {
    fontFamily: 'Inter',
    fontSize: 16,
    color: COLORS.onSurfaceVariant,
    marginBottom: 4,
  },
  displayLg: {
    fontFamily: 'System', // Fallback for Manrope
    fontWeight: '800',
    fontSize: 36,
    color: COLORS.onSurface,
    letterSpacing: -1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHighest,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 999, // pill-shaped
    marginBottom: 40,
  },
  searchPlaceholder: {
    color: COLORS.primaryContainer,
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 20,
  },
  listContainer: {
    gap: 16, // Vertical whitespace instead of lines
  },
  routeCard: {
    backgroundColor: COLORS.surface, // Shift tone based on rule
    padding: 16,
    borderRadius: 24, // md/lg corner radius
  },
  routeCardZebra: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  routeBadge: {
    backgroundColor: COLORS.primaryContainer,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  routeBadgeText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '800',
    fontSize: 16,
  },
  routeName: {
    color: COLORS.onSurface,
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  routeDetailsRecessed: {
    backgroundColor: COLORS.surfaceContainer, // Recessed look
    padding: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  routeMetadata: {
    color: COLORS.onSurfaceVariant,
    fontSize: 14,
    fontWeight: '500',
  },
});
