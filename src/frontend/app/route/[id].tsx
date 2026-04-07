import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { COLORS, SIZES, RADIUS, FONTS } from '../../constants/theme';
import api from '../../services/api';
import { LiveMap } from '../../components/map/LiveMap';
import { useLiveVehicles } from '../../hooks/use-live-vehicles';
import { StatusPill } from '../../components/StatusPill';
import { StaleDataBanner } from '../../components/StaleDataBanner';
import { useNetworkStatus } from '../../hooks/use-network-status';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_PEEK_HEIGHT = SCREEN_HEIGHT * 0.4;
const SHEET_EXPAND_HEIGHT = SCREEN_HEIGHT * 0.85;

export default function RouteDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [prediction, setPrediction] = useState<any>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(true);

  // Poll live vehicles using adaptive hook
  const { vehicles, isLoading: loadingVehicles, isStale, error } = useLiveVehicles(id as string, true);
  const { isConnected } = useNetworkStatus();

  // Bottom Sheet Animation State
  const translateY = useSharedValue(SCREEN_HEIGHT - SHEET_PEEK_HEIGHT);

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const response = await api.get(`/routes/${id}/predict`);
        setPrediction(response.data.prediction);
      } catch (error) {
        console.log('Error fetching prediction:', error);
      } finally {
        setLoadingPrediction(false);
      }
    };
    fetchPrediction();
    
    // Auto-expand sheet slightly on mount to indicate dragging
    translateY.value = withSpring(SCREEN_HEIGHT - SHEET_PEEK_HEIGHT - 50, { damping: 15 });
    setTimeout(() => {
        translateY.value = withSpring(SCREEN_HEIGHT - SHEET_PEEK_HEIGHT, { damping: 15 });
    }, 400);

  }, [id]);

  const panGesture = Gesture.Pan()
    .onChange((event) => {
        translateY.value += event.changeY;
    })
    .onEnd((event) => {
        if (event.velocityY < -500 || translateY.value < SCREEN_HEIGHT - (SHEET_PEEK_HEIGHT + SHEET_EXPAND_HEIGHT) / 2) {
            translateY.value = withSpring(SCREEN_HEIGHT - SHEET_EXPAND_HEIGHT, { damping: 15, stiffness: 100 });
        } else {
            translateY.value = withSpring(SCREEN_HEIGHT - SHEET_PEEK_HEIGHT, { damping: 15, stiffness: 100 });
        }
    });

  const bottomSheetStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <View style={styles.container}>
      <StaleDataBanner isVisible={isStale || !isConnected} />
      <View style={styles.mapContainer}>
          <LiveMap vehicles={vehicles} />
      </View>

      {/* Floating Header Back Button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.onSurface} />
        </TouchableOpacity>
        <View style={styles.routeBadge}>
            <Text style={styles.routeBadgeText}>{id}</Text>
        </View>
      </View>

      {/* Glassmorphism Bottom Sheet */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.bottomSheet, bottomSheetStyle]}>
          {Platform.OS === 'android' ? (
              <View style={[StyleSheet.absoluteFill, styles.androidFallbackBackground]} />
          ) : (
              <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
          )}

          <View style={styles.sheetContent}>
              <View style={styles.dragHandle} />
              
              {loadingPrediction ? (
                  <ActivityIndicator size="large" color={COLORS.primaryContainer} style={{ marginTop: 40 }} />
              ) : (
                  <>
                      {/* Prediction Status */}
                      <StatusPill 
                          status={prediction?.status || 'on-time'} 
                          label={prediction?.status === 'delayed' ? 'Delayed' : 'On Time'} 
                      />
                      
                      {/* Delay Magnitude */}
                      <Text style={styles.delayMagnitude}>
                        {prediction?.predicted_delay_minutes > 0.5 
                            ? `${Math.ceil(prediction.predicted_delay_minutes)} min delay`
                            : 'Good Service'
                        }
                      </Text>

                      <Text style={styles.confidenceText}>
                          Confidence: {(prediction?.confidence * 100)?.toFixed(0)}%
                      </Text>

                      {/* Line-free card list placeholder for stops */}
                      <View style={styles.stopsList}>
                          <Text style={{color: COLORS.onSurfaceVariant, paddingBottom: SIZES.md}}>Upcoming Stops</Text>
                          <View style={styles.stopCard}>
                              <Text style={styles.stopName}>Front St West</Text>
                              <Text style={styles.stopTime}>Arriving in 2 min</Text>
                          </View>
                          <View style={[styles.stopCard, styles.stopCardZebra]}>
                              <Text style={styles.stopName}>King St West</Text>
                              <Text style={styles.stopTime}>Arriving in 4 min</Text>
                          </View>
                      </View>
                  </>
              )}
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  mapContainer: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 60,
    left: 24,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  routeBadge: {
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: RADIUS.full,
    shadowColor: COLORS.primaryContainer,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  routeBadgeText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '800',
    fontSize: 16,
  },
  bottomSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: SCREEN_HEIGHT,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    overflow: 'hidden',
    zIndex: 20,
  },
  androidFallbackBackground: {
      backgroundColor: 'rgba(57, 36, 33, 0.95)', // Solid dark fallback for android
  },
  sheetContent: {
      padding: SIZES.lg,
      height: '100%',
  },
  dragHandle: {
      width: 40,
      height: 5,
      backgroundColor: COLORS.onSurfaceVariant,
      borderRadius: RADIUS.full,
      alignSelf: 'center',
      marginBottom: SIZES.lg,
      opacity: 0.5,
  },
  delayMagnitude: {
      ...FONTS.displayLg,
      color: COLORS.onSurface,
      marginTop: SIZES.md,
  },
  confidenceText: {
      ...FONTS.bodyLg,
      color: COLORS.onSurfaceVariant,
      marginTop: SIZES.sm,
      marginBottom: SIZES.xl,
  },
  stopsList: {
      marginTop: SIZES.md,
  },
  stopCard: {
      backgroundColor: COLORS.transparent,
      paddingVertical: SIZES.md,
      paddingHorizontal: SIZES.md,
      borderRadius: RADIUS.md,
      marginBottom: SIZES.sm,
  },
  stopCardZebra: {
      backgroundColor: COLORS.surfaceContainerLow,
  },
  stopName: {
      ...FONTS.bodyLg,
      color: COLORS.onSurface,
      fontWeight: '600',
  },
  stopTime: {
      ...FONTS.bodySm,
      color: COLORS.primary,
      marginTop: 4,
  }
});
