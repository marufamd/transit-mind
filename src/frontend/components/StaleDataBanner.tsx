import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';

interface StaleDataBannerProps {
    isVisible: boolean;
    minutesStale?: number;
}

export function StaleDataBanner({ isVisible, minutesStale }: StaleDataBannerProps) {
    if (!isVisible) return null;

    return (
        <View style={styles.container}>
            <Ionicons name="warning" size={20} color={COLORS.onErrorContainer} />
            <Text style={styles.text}>
                Live data unavailable. 
                {minutesStale ? ` Showing cached data from ${minutesStale}m ago.` : ' Showing scheduled times.'}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.errorContainer,
        padding: SIZES.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        ...FONTS.bodySm,
        color: COLORS.onErrorContainer,
        marginLeft: SIZES.sm,
        fontWeight: '600',
    }
});
