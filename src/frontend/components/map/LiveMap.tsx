import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { UrlTile, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { VehicleMarker } from './VehicleMarker';
import { Vehicle } from '../../hooks/use-live-vehicles';
import { COLORS } from '../../constants/theme';

interface LiveMapProps {
    vehicles: Vehicle[];
    routeCoordinates?: { latitude: number; longitude: number }[];
    initialRegion?: {
        latitude: number;
        longitude: number;
        latitudeDelta: number;
        longitudeDelta: number;
    };
}

const TORONTO_CENTER = {
    latitude: 43.6532,
    longitude: -79.3832,
    latitudeDelta: 0.15,
    longitudeDelta: 0.15,
};

export function LiveMap({ vehicles, routeCoordinates = [], initialRegion = TORONTO_CENTER }: LiveMapProps) {
    // Shared animation values for all markers on screen
    const pulseScale = useSharedValue(1);
    const pulseOpacity = useSharedValue(0.4);

    useEffect(() => {
        pulseScale.value = withRepeat(
            withTiming(2.5, { duration: 2000 }),
            -1,
            false // Try not to reverse, just loops
        );
        pulseOpacity.value = withRepeat(
            withTiming(0, { duration: 2000 }),
            -1,
            false
        );
    }, [pulseScale, pulseOpacity]);

    return (
        <View style={styles.container}>
            <MapView
                provider={PROVIDER_DEFAULT}
                style={styles.map}
                initialRegion={initialRegion}
                mapType="none" // Important to hide Apple/Google tiles so CartoDB shows through clearly
            >
                {/* CartoDB Dark Matter free tiles */}
                <UrlTile
                    urlTemplate="https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
                    maximumZ={20}
                    flipY={false}
                />

                {routeCoordinates.length > 0 && (
                    <Polyline
                        coordinates={routeCoordinates}
                        strokeColor={COLORS.primaryContainer}
                        strokeWidth={4}
                        lineCap="round"
                        lineJoin="round"
                    />
                )}

                {vehicles.map((vehicle) => (
                    <VehicleMarker 
                        key={vehicle.vehicle_id} 
                        vehicle={vehicle} 
                        pulseScale={pulseScale} 
                        pulseOpacity={pulseOpacity} 
                    />
                ))}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.surface, 
    },
    map: {
        width: '100%',
        height: '100%',
    },
});
