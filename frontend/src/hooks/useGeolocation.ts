import { useState, useCallback } from 'react';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  loading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    loading: false,
    error: null,
  });

  const captureLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser.',
      }));
      return Promise.reject(new Error('Geolocation unsupported'));
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            latitude: Number(pos.coords.latitude.toFixed(6)),
            longitude: Number(pos.coords.longitude.toFixed(6)),
          };
          setState({
            latitude: coords.latitude,
            longitude: coords.longitude,
            loading: false,
            error: null,
          });
          resolve(coords);
        },
        (err) => {
          let message = 'Unable to retrieve GPS location.';
          if (err.code === err.PERMISSION_DENIED) {
            message = 'Location permission denied. Please allow GPS access or enter coordinates manually.';
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            message = 'GPS signal unavailable. Please try again or pick location on the map.';
          } else if (err.code === err.TIMEOUT) {
            message = 'Location request timed out. Please retry.';
          }
          setState((prev) => ({ ...prev, loading: false, error: message }));
          reject(new Error(message));
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
  }, []);

  return { ...state, captureLocation };
}
