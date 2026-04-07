import { useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import api from '../services/api';

export interface Vehicle {
  vehicle_id: string;
  trip_id: string;
  route_id: string;
  latitude: number;
  longitude: number;
  bearing: number;
  speed: number;
  delay_seconds: number;
  current_status: string;
  timestamp: number;
}

export function useLiveVehicles(routeId: string, isActiveScreen: boolean = true) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const errorCountRef = useRef(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let appStateSub: any;

    const fetchVehicles = async () => {
      try {
        const response = await api.get(`/routes/${routeId}/live`);
        setVehicles(response.data.vehicles || []);
        setIsStale(response.data.is_stale || false);
        setError(null);
        errorCountRef.current = 0; // reset
      } catch (err: any) {
        setError(err);
        setIsStale(true);
        errorCountRef.current += 1;
      } finally {
        setIsLoading(false);
      }
    };

    const scheduleNextPoll = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      
      let nextInterval = 10000; // base 10 seconds
      if (!isActiveScreen) {
        nextInterval = 60000; // Background tab gets 60 seconds
      }

      // Exponential backoff
      if (errorCountRef.current > 0) {
        nextInterval = Math.min(60000, nextInterval * Math.pow(2, errorCountRef.current - 1));
      }

      timerRef.current = setTimeout(() => {
        if (AppState.currentState === 'active') {
          fetchVehicles().then(scheduleNextPoll);
        } else {
          // If backgrounded, just schedule to check again
          scheduleNextPoll();
        }
      }, nextInterval);
    };

    // Initial fetch if active
    if (isActiveScreen && AppState.currentState === 'active') {
      setIsLoading(true);
      fetchVehicles().then(scheduleNextPoll);
    } else {
      scheduleNextPoll();
    }

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && isActiveScreen) {
        // App just foregrounded, refresh immediately
        fetchVehicles();
      }
    };

    appStateSub = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (appStateSub) appStateSub.remove();
    };
  }, [routeId, isActiveScreen]);

  return { vehicles, isLoading, isStale, error };
}
