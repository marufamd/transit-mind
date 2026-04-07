import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { Vehicle } from '../../hooks/use-live-vehicles';
import { COLORS } from '../../constants/theme';

interface VehicleMarkerProps {
    vehicle: Vehicle;
    pulseScale: SharedValue<number>;
    pulseOpacity: SharedValue<number>;
}

export function VehicleMarker({ vehicle, pulseScale, pulseOpacity }: VehicleMarkerProps) {
    const animatedPulseStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: pulseScale.value }],
            opacity: pulseOpacity.value,
        };
    });

    const isDelayed = vehicle.delay_seconds > 120; // More than 2 mins
    const markerColor = isDelayed ? COLORS.errorContainer : COLORS.tertiaryContainer;

    return (
        <Marker
            coordinate={{ latitude: vehicle.latitude, longitude: vehicle.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            rotation={vehicle.bearing}
            flat={true} 
            title={`Vehicle ${vehicle.vehicle_id}`}
            description={isDelayed ? `Delayed by ${Math.round(vehicle.delay_seconds / 60)}m` : "On time"}
        >
            <View style={styles.markerContainer}>
                {/* Expanding outer pulse */}
                <Animated.View style={[
                    styles.pulseRing, 
                    { backgroundColor: markerColor },
                    animatedPulseStyle
                ]} />
                
                {/* Inner solid dot */}
                <View style={[styles.innerDot, { backgroundColor: markerColor }]} />
                
                {/* Direction indicator (triangle) could be added here if desired */}
            </View>
        </Marker>
    );
}

const SIZE = 24;

const styles = StyleSheet.create({
    markerContainer: {
        width: SIZE*3,
        height: SIZE*3,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pulseRing: {
        position: 'absolute',
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
    },
    innerDot: {
        width: SIZE / 2,
        height: SIZE / 2,
        borderRadius: SIZE / 4,
        borderWidth: 1.5,
        borderColor: COLORS.surface, // Outline helps separation from map
    }
});
