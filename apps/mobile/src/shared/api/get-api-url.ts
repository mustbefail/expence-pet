import Constants from 'expo-constants';

// In dev, derive host from Expo's Metro bundler URL so we never hardcode the LAN IP.
// Constants.expoConfig.hostUri looks like "192.168.0.118:8081" — we reuse the host with the API port.
// In production (or when hostUri is unavailable), fall back to EXPO_PUBLIC_API_URL.
function resolveApiUrl(): string {
  if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const host = hostUri.split(':')[0];
      const url = `http://${host}/api`;
      console.warn(`[API] resolved from hostUri: ${url} (raw: ${hostUri})`);
      return url;
    }
    console.warn(
      `[API] hostUri unavailable, falling back to env: ${process.env.EXPO_PUBLIC_API_URL}`,
    );
  }
  return process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';
}

export const API_URL = resolveApiUrl();
