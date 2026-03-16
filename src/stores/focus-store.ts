import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TimerMode, TimerStatus, FocusSession, FocusStats, FocusSettings } from '@/types';

interface FocusState {
  // Timer State
  mode: TimerMode;
  status: TimerStatus;
  timeRemaining: number; // in seconds
  totalTime: number; // in seconds
  
  // Session
  currentSession: FocusSession | null;
  sessionsToday: FocusSession[];
  pomodoroCount: number;
  
  // Settings
  settings: FocusSettings;
  
  // Deep Work
  deepWorkActive: boolean;
  customDuration: number;
  
  // Sound
  backgroundSound: string | null;
  soundVolume: number;
  
  // Associated Task
  activeTaskId: string | null;
  activeTaskTitle: string | null;
  
  // Actions - Timer Control
  startTimer: (mode?: TimerMode) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipToBreak: () => void;
  tick: () => void;
  
  // Session Management
  startSession: (taskId?: string, taskTitle?: string) => void;
  completeSession: () => void;
  cancelSession: () => void;
  
  // Settings
  updateSettings: (settings: Partial<FocusSettings>) => void;
  setCustomDuration: (minutes: number) => void;
  
  // Sound
  setBackgroundSound: (sound: string | null) => void;
  setVolume: (volume: number) => void;
  
  // Stats
  getTodayStats: () => FocusStats;
  getWeekStats: () => FocusStats;
  loadTodaySessions: (sessions: FocusSession[]) => void;
  
  // Mode Switching
  setMode: (mode: TimerMode) => void;
  
  // Timer duration helpers
  getTimerDuration: (mode: TimerMode) => number;
}

const defaultSettings: FocusSettings = {
  pomodoroDuration: 25, // minutes
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  focusSound: 'chime',
  autoStartBreaks: false,
  autoStartPomodoros: false,
};

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      // Initial Timer State
      mode: 'pomodoro',
      status: 'idle',
      timeRemaining: defaultSettings.pomodoroDuration * 60,
      totalTime: defaultSettings.pomodoroDuration * 60,
      
      // Initial Session State
      currentSession: null,
      sessionsToday: [],
      pomodoroCount: 0,
      
      // Settings
      settings: defaultSettings,
      
      // Deep Work
      deepWorkActive: false,
      customDuration: 45,
      
      // Sound
      backgroundSound: null,
      soundVolume: 0.5,
      
      // Active Task
      activeTaskId: null,
      activeTaskTitle: null,
      
      // Timer Control Actions
      startTimer: (mode) => {
        const state = get();
        const timerMode = mode || state.mode;
        const duration = state.getTimerDuration(timerMode);
        
        set({
          mode: timerMode,
          status: 'running',
          timeRemaining: duration,
          totalTime: duration,
        });
      },
      
      pauseTimer: () => {
        set({ status: 'paused' });
      },
      
      resumeTimer: () => {
        set({ status: 'running' });
      },
      
      resetTimer: () => {
        const state = get();
        const duration = state.getTimerDuration(state.mode);
        
        set({
          status: 'idle',
          timeRemaining: duration,
          totalTime: duration,
          currentSession: null,
        });
      },
      
      skipToBreak: () => {
        const state = get();
        
        // Determine next break type
        const nextPomodoroCount = state.pomodoroCount + 1;
        const isLongBreak = nextPomodoroCount % state.settings.longBreakInterval === 0;
        
        const breakMode: TimerMode = isLongBreak ? 'longBreak' : 'shortBreak';
        const duration = state.getTimerDuration(breakMode);
        
        set({
          mode: breakMode,
          status: 'idle',
          timeRemaining: duration,
          totalTime: duration,
          pomodoroCount: nextPomodoroCount,
        });
      },
      
      tick: () => {
        const state = get();
        
        if (state.status !== 'running') return;
        
        if (state.timeRemaining <= 1) {
          // Timer completed
          get().completeSession();
          return;
        }
        
        set({ timeRemaining: state.timeRemaining - 1 });
      },
      
      // Session Management
      startSession: (taskId, taskTitle) => {
        const state = get();
        
        const session: FocusSession = {
          id: `session-${Date.now()}`,
          userId: '',
          startTime: new Date(),
          endTime: undefined,
          duration: Math.floor(state.totalTime / 60),
          type: state.mode === 'pomodoro' ? 'pomodoro' : state.mode === 'deepWork' ? 'deep_work' : 'custom',
          taskId,
          taskTitle,
          wasCompleted: false,
          interruptions: 0,
          notes: undefined,
          createdAt: new Date(),
        };
        
        set({
          currentSession: session,
          activeTaskId: taskId || null,
          activeTaskTitle: taskTitle || null,
          status: 'running',
        });
      },
      
      completeSession: () => {
        const state = get();
        
        if (state.currentSession) {
          const completedSession: FocusSession = {
            ...state.currentSession,
            endTime: new Date(),
            wasCompleted: true,
          };
          
          const wasPomodoro = state.mode === 'pomodoro';
          const newPomodoroCount = wasPomodoro ? state.pomodoroCount + 1 : state.pomodoroCount;
          
          // Determine next mode
          let nextMode: TimerMode;
          if (wasPomodoro) {
            const isLongBreak = newPomodoroCount % state.settings.longBreakInterval === 0;
            nextMode = isLongBreak ? 'longBreak' : 'shortBreak';
          } else {
            nextMode = 'pomodoro';
          }
          
          const nextDuration = state.getTimerDuration(nextMode);
          
          set({
            sessionsToday: [...state.sessionsToday, completedSession],
            currentSession: null,
            pomodoroCount: newPomodoroCount,
            mode: nextMode,
            status: 'completed',
            timeRemaining: nextDuration,
            totalTime: nextDuration,
          });
        } else {
          // No session was started, just reset
          set({ status: 'completed' });
        }
      },
      
      cancelSession: () => {
        const state = get();
        
        if (state.currentSession) {
          const cancelledSession: FocusSession = {
            ...state.currentSession,
            endTime: new Date(),
            wasCompleted: false,
          };
          
          set({
            sessionsToday: [...state.sessionsToday, cancelledSession],
            currentSession: null,
            status: 'idle',
          });
        } else {
          set({ status: 'idle' });
        }
      },
      
      // Settings
      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        }));
      },
      
      setCustomDuration: (minutes) => {
        set({ 
          customDuration: minutes,
          timeRemaining: minutes * 60,
          totalTime: minutes * 60,
        });
      },
      
      // Sound
      setBackgroundSound: (sound) => set({ backgroundSound: sound }),
      
      setVolume: (volume) => set({ soundVolume: volume }),
      
      // Stats
      getTodayStats: () => {
        const state = get();
        const completedSessions = state.sessionsToday.filter((s) => s.wasCompleted);
        
        const totalMinutesToday = completedSessions.reduce(
          (sum, s) => sum + s.duration, 
          0
        );
        
        const sessionsToday = completedSessions.length;
        const averageSessionLength = sessionsToday > 0 
          ? Math.round(totalMinutesToday / sessionsToday) 
          : 0;
        
        const longestSession = Math.max(
          0, 
          ...completedSessions.map((s) => s.duration)
        );
        
        return {
          totalMinutesToday,
          sessionsToday,
          averageSessionLength,
          totalMinutesWeek: 0,
          sessionsWeek: 0,
          longestSession,
        };
      },
      
      getWeekStats: () => {
        const state = get();
        
        // Get start of current week
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        
        // Filter sessions from this week (including today's sessions)
        const weekSessions = state.sessionsToday.filter((s) => {
          const sessionDate = new Date(s.startTime);
          return sessionDate >= startOfWeek;
        });
        
        const completedSessions = weekSessions.filter((s) => s.wasCompleted);
        
        const totalMinutesWeek = completedSessions.reduce(
          (sum, s) => sum + s.duration, 
          0
        );
        
        const sessionsWeek = completedSessions.length;
        
        return {
          totalMinutesToday: state.getTodayStats().totalMinutesToday,
          sessionsToday: state.sessionsToday.filter((s) => s.wasCompleted).length,
          averageSessionLength: sessionsWeek > 0 
            ? Math.round(totalMinutesWeek / sessionsWeek) 
            : 0,
          totalMinutesWeek,
          sessionsWeek,
          longestSession: Math.max(0, ...completedSessions.map((s) => s.duration)),
        };
      },
      
      loadTodaySessions: (sessions) => {
        set({ sessionsToday: sessions });
      },
      
      // Mode Switching
      setMode: (mode) => {
        const state = get();
        const duration = state.getTimerDuration(mode);
        
        set({
          mode,
          status: 'idle',
          timeRemaining: duration,
          totalTime: duration,
        });
      },
      
      // Timer Duration Helper
      getTimerDuration: (mode) => {
        const state = get();
        
        switch (mode) {
          case 'pomodoro':
            return state.settings.pomodoroDuration * 60;
          case 'shortBreak':
            return state.settings.shortBreakDuration * 60;
          case 'longBreak':
            return state.settings.longBreakDuration * 60;
          case 'deepWork':
            return 90 * 60; // 90 minutes default deep work
          case 'custom':
            return state.customDuration * 60;
          default:
            return state.settings.pomodoroDuration * 60;
        }
      },
    }),
    {
      name: 'daily-os-focus',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        settings: state.settings,
        pomodoroCount: state.pomodoroCount,
        customDuration: state.customDuration,
        backgroundSound: state.backgroundSound,
        soundVolume: state.soundVolume,
        sessionsToday: state.sessionsToday,
      }),
    }
  )
);
