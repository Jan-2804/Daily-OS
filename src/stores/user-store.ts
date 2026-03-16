import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { 
  User, 
  UserSettings, 
  UserPreferences, 
  TaskPriority,
  Theme 
} from '@/types';

interface UserState {
  // User Data
  user: User | null;
  isAuthenticated: boolean;
  
  // Settings
  settings: UserSettings;
  
  // Preferences
  preferences: UserPreferences;
  
  // Onboarding
  hasCompletedOnboarding: boolean;
  onboardingStep: number;
  
  // Actions - User
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  clearUser: () => void;
  
  // Actions - Authentication
  setAuthenticated: (authenticated: boolean) => void;
  logout: () => void;
  
  // Actions - Settings
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
  
  // Actions - Preferences
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
  
  // Actions - Onboarding
  setOnboardingComplete: (complete: boolean) => void;
  setOnboardingStep: (step: number) => void;
  nextOnboardingStep: () => void;
  
  // Helpers
  getTimezone: () => string;
  getTheme: () => Theme;
  getFocusSettings: () => {
    pomodoroDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
    longBreakInterval: number;
  };
}

// Default settings
const defaultSettings: UserSettings = {
  id: '',
  userId: '',
  theme: 'system',
  primaryColor: '#6366f1',
  accentColor: '#8b5cf6',
  fontSize: 'medium',
  animationsEnabled: true,
  soundsEnabled: true,
  soundVolume: 0.5,
  layoutMode: 'default',
  dailyReminderEnabled: true,
  dailyReminderTime: '20:00',
  habitReminderEnabled: true,
  focusReminderEnabled: true,
  gamificationEnabled: true,
  motivationalQuotes: true,
  pomodoroDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  focusSound: 'chime',
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Default preferences
const defaultPreferences: UserPreferences = {
  defaultTaskPriority: 'medium',
  defaultTaskView: 'list',
  habitViewMode: 'list',
  journalViewMode: 'daily',
  focusDefaultMode: 'pomodoro',
  weekStartsOn: 1, // Monday
  dateFormat: 'dd.MM.yyyy',
  timeFormat: '24h',
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // Initial User
      user: null,
      isAuthenticated: false,
      
      // Initial Settings
      settings: defaultSettings,
      
      // Initial Preferences
      preferences: defaultPreferences,
      
      // Initial Onboarding
      hasCompletedOnboarding: false,
      onboardingStep: 0,
      
      // User Actions
      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user 
      }),
      
      updateUser: (updates) => set((state) => ({
        user: state.user 
          ? { ...state.user, ...updates, updatedAt: new Date() }
          : null
      })),
      
      clearUser: () => set({ 
        user: null, 
        isAuthenticated: false 
      }),
      
      // Authentication Actions
      setAuthenticated: (authenticated) => set({ 
        isAuthenticated: authenticated 
      }),
      
      logout: () => set({
        user: null,
        isAuthenticated: false,
      }),
      
      // Settings Actions
      updateSettings: (updates) => set((state) => ({
        settings: { 
          ...state.settings, 
          ...updates, 
          updatedAt: new Date() 
        }
      })),
      
      resetSettings: () => set({ settings: defaultSettings }),
      
      // Preferences Actions
      updatePreferences: (updates) => set((state) => ({
        preferences: { ...state.preferences, ...updates }
      })),
      
      resetPreferences: () => set({ preferences: defaultPreferences }),
      
      // Onboarding Actions
      setOnboardingComplete: (complete) => set({ 
        hasCompletedOnboarding: complete 
      }),
      
      setOnboardingStep: (step) => set({ onboardingStep: step }),
      
      nextOnboardingStep: () => set((state) => ({
        onboardingStep: state.onboardingStep + 1
      })),
      
      // Helpers
      getTimezone: () => {
        const state = get();
        return state.user?.timezone || 'Europe/Berlin';
      },
      
      getTheme: () => {
        const state = get();
        return state.settings.theme;
      },
      
      getFocusSettings: () => {
        const state = get();
        return {
          pomodoroDuration: state.settings.pomodoroDuration,
          shortBreakDuration: state.settings.shortBreakDuration,
          longBreakDuration: state.settings.longBreakDuration,
          longBreakInterval: state.settings.longBreakInterval,
        };
      },
    }),
    {
      name: 'daily-os-user',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        settings: state.settings,
        preferences: state.preferences,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        onboardingStep: state.onboardingStep,
      }),
    }
  )
);
