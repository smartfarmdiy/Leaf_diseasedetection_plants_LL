export interface UserProfile {
  name: string;
  email: string;
  farmName: string;
  role: string;
  avatarIcon: 'farmer' | 'sprout' | 'user' | 'drone' | 'lab' | 'leaf';
  avatarBg: string;
  cropFocus: string[];
  location: string;
  farmAreaRai: number;
  preferredLanguage: 'th' | 'en';
  measurementUnit: 'metric' | 'imperial';
  notificationPreferences: {
    diseaseAlerts: boolean;
    irrigationReminders: boolean;
    weatherWarnings: boolean;
    droneTasks: boolean;
  };
}

export interface GeminiSettings {
  customApiKey: string;
  preferredModel: 'gemini-3.8-flash' | 'gemini-3.1-pro-preview' | 'gemini-3.1-flash-lite';
  personaStyle: 'expert' | 'practical' | 'organic';
  responseLanguage: 'th' | 'en' | 'auto';
  temperature: number;
  lastTestedAt?: string;
  lastTestStatus?: 'success' | 'error' | 'untested';
  lastTestLatencyMs?: number;
  lastTestError?: string;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Smart Farmer',
  email: 'jatuphonplo@gmail.com',
  farmName: 'Green Horizon Precision Farm',
  role: 'Farm Manager & Agronomist',
  avatarIcon: 'farmer',
  avatarBg: '#10b981',
  cropFocus: ['Tomato', 'Corn (Maize)', 'Rice', 'Strawberry'],
  location: 'Nakhon Ratchasima, Thailand',
  farmAreaRai: 25,
  preferredLanguage: 'th',
  measurementUnit: 'metric',
  notificationPreferences: {
    diseaseAlerts: true,
    irrigationReminders: true,
    weatherWarnings: true,
    droneTasks: true,
  },
};

export const DEFAULT_GEMINI_SETTINGS: GeminiSettings = {
  customApiKey: '',
  preferredModel: 'gemini-3.8-flash',
  personaStyle: 'expert',
  responseLanguage: 'th',
  temperature: 0.2,
  lastTestStatus: 'untested',
};

const PROFILE_STORAGE_KEY = 'smart_farm_user_profile';
const GEMINI_STORAGE_KEY = 'smart_farm_gemini_settings';

export function loadStoredUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    return { ...DEFAULT_USER_PROFILE, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load user profile from storage', e);
    return DEFAULT_USER_PROFILE;
  }
}

export function saveStoredUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save user profile to storage', e);
  }
}

export function loadStoredGeminiSettings(): GeminiSettings {
  try {
    const raw = localStorage.getItem(GEMINI_STORAGE_KEY);
    if (!raw) return DEFAULT_GEMINI_SETTINGS;
    return { ...DEFAULT_GEMINI_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load gemini settings from storage', e);
    return DEFAULT_GEMINI_SETTINGS;
  }
}

export function saveStoredGeminiSettings(settings: GeminiSettings): void {
  try {
    localStorage.setItem(GEMINI_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save gemini settings to storage', e);
  }
}

export function getGeminiFetchHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const raw = localStorage.getItem(GEMINI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.customApiKey && typeof parsed.customApiKey === 'string' && parsed.customApiKey.trim()) {
        headers['x-gemini-api-key'] = parsed.customApiKey.trim();
      }
      if (parsed.preferredModel && typeof parsed.preferredModel === 'string' && parsed.preferredModel.trim()) {
        headers['x-gemini-model'] = parsed.preferredModel.trim();
      }
    }
  } catch (e) {
    // fallback gracefully
  }
  return headers;
}

