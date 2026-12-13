import Constants from 'expo-constants';
/**
 * RenewRadar runtime config. The Java backend (Spring Boot, in
 * backend/) serves POST /api/guide. On web the app calls the
 * same-origin /api path when a backend is deployed alongside; on
 * native, EXPO_PUBLIC_API_URL is the deployed origin. The Java
 * service is build-verified only in this build and is not hosted,
 * so the app normally falls back to its on-device demo guide
 * (lib/demoGuide.ts) and labels the result DEMO. The Gemini key
 * lives server-side only, never in app code.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const API_BASE_DEFAULT = '';
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const aiMode: 'live' | 'demo' = 'demo';
export const appName: string = Constants.expoConfig?.name ?? 'RenewRadar';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
