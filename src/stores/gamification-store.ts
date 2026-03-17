import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { 
  Achievement, 
  Badge, 
  UserBadge, 
  DailyChallenge, 
  Challenge,
  PersonalRecord 
} from '@/types';

interface GamificationState {
  // User Progress
  points: number;
  dailyPoints: number;
  weeklyPoints: number;
  monthlyPoints: number;
  
  // Level System
  level: number;
  experience: number;
  experienceToNextLevel: number;
  
  // Streaks
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date | null;
  
  // Stats
  tasksCompleted: number;
  habitsCompleted: number;
  focusMinutes: number;
  
  // Achievements
  achievement: Achievement | null;
  unlockedBadges: UserBadge[];
  allBadges: Badge[];
  
  // Daily Challenge
  dailyChallenge: DailyChallenge | null;
  
  // Active Challenges
  activeChallenges: Challenge[];
  
  // Personal Records
  personalRecords: PersonalRecord[];
  
  // Notifications
  showLevelUp: boolean;
  newBadges: Badge[];
  
  // Actions - Points
  addPoints: (points: number, reason: string) => void;
  resetDailyPoints: () => void;
  resetWeeklyPoints: () => void;
  resetMonthlyPoints: () => void;
  
  // Actions - Level
  checkLevelUp: () => void;
  levelUp: () => void;
  
  // Actions - Streaks
  updateStreak: () => void;
  breakStreak: () => void;
  
  // Actions - Stats
  incrementTasksCompleted: () => void;
  incrementHabitsCompleted: () => void;
  addFocusMinutes: (minutes: number) => void;
  
  // Actions - Achievements
  checkAchievements: () => void;
  unlockBadge: (badgeId: string) => void;
  hasBadge: (badgeId: string) => boolean;
  
  // Actions - Daily Challenge
  generateDailyChallenge: () => void;
  updateChallengeProgress: (type: string, amount: number) => void;
  completeDailyChallenge: () => void;
  
  // Actions - Challenges
  addChallenge: (challenge: Challenge) => void;
  updateChallenge: (id: string, progress: number) => void;
  completeChallenge: (id: string) => void;
  
  // Actions - Personal Records
  checkPersonalRecord: (type: string, value: number) => boolean;
  updatePersonalRecord: (type: string, value: number) => void;
  
  // Actions - Notifications
  dismissLevelUp: () => void;
  dismissNewBadges: () => void;
  
  // Actions - Data Loading
  loadAchievement: (achievement: Achievement) => void;
  loadBadges: (badges: Badge[]) => void;
  loadUserBadges: (userBadges: UserBadge[]) => void;
  
  // Helpers
  getPointsForLevel: (level: number) => number;
  getProgressToNextLevel: () => number;
  getPointsByPeriod: (period: 'daily' | 'weekly' | 'monthly') => number;
}

// Point values for different actions
const POINT_VALUES = {
  task_completed: 10,
  task_high_priority: 5, // bonus
  habit_completed: 15,
  habit_streak_bonus: 2, // per day of streak
  focus_session: 5, // per minute
  journal_entry: 20,
  daily_challenge: 50,
  badge_unlocked: 100,
  level_up: 200,
};

// Calculate XP needed for level
const getXPForLevel = (level: number): number => {
  // Formula: 100 * level^1.5
  return Math.floor(100 * Math.pow(level, 1.5));
};

// Daily challenge templates
const challengeTemplates = [
  { type: 'task', title: 'Task Master', description: 'Complete 5 tasks today', target: 5, points: 50, icon: '✅' },
  { type: 'habit', title: 'Habit Hero', description: 'Complete all habits today', target: 3, points: 60, icon: '🎯' },
  { type: 'focus', title: 'Focus Champion', description: 'Complete 4 pomodoro sessions', target: 4, points: 70, icon: '🍅' },
  { type: 'journal', title: 'Reflective Mind', description: 'Write a journal entry', target: 1, points: 40, icon: '📝' },
  { type: 'special', title: 'Productivity Pro', description: 'Achieve 80% daily score', target: 80, points: 100, icon: '⭐' },
];

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      // Initial User Progress
      points: 0,
      dailyPoints: 0,
      weeklyPoints: 0,
      monthlyPoints: 0,
      
      // Initial Level
      level: 1,
      experience: 0,
      experienceToNextLevel: 100,
      
      // Initial Streaks
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: null,
      
      // Initial Stats
      tasksCompleted: 0,
      habitsCompleted: 0,
      focusMinutes: 0,
      
      // Initial Achievements
      achievement: null,
      unlockedBadges: [],
      allBadges: [],
      
      // Initial Challenge
      dailyChallenge: null,
      
      // Initial Active Challenges
      activeChallenges: [],
      
      // Initial Personal Records
      personalRecords: [],
      
      // Initial Notifications
      showLevelUp: false,
      newBadges: [],
      
      // Points Actions
      addPoints: (amount, _reason) => {
        set((state) => {
          const newExperience = state.experience + amount;
          const newPoints = state.points + amount;
          const newDailyPoints = state.dailyPoints + amount;
          const newWeeklyPoints = state.weeklyPoints + amount;
          const newMonthlyPoints = state.monthlyPoints + amount;
          
          // Check for level up
          let newLevel = state.level;
          let newExpToNext = state.experienceToNextLevel;
          let showLevelUp = state.showLevelUp;
          
          if (newExperience >= state.experienceToNextLevel) {
            newLevel = state.level + 1;
            newExpToNext = getXPForLevel(newLevel + 1);
            showLevelUp = true;
          }
          
          return {
            points: newPoints,
            dailyPoints: newDailyPoints,
            weeklyPoints: newWeeklyPoints,
            monthlyPoints: newMonthlyPoints,
            experience: newExperience >= state.experienceToNextLevel 
              ? newExperience - state.experienceToNextLevel 
              : newExperience,
            level: newLevel,
            experienceToNextLevel: newExpToNext,
            showLevelUp,
          };
        });
        
        // Check achievements after adding points
        get().checkAchievements();
      },
      
      resetDailyPoints: () => set({ dailyPoints: 0 }),
      
      resetWeeklyPoints: () => set({ weeklyPoints: 0 }),
      
      resetMonthlyPoints: () => set({ monthlyPoints: 0 }),
      
      // Level Actions
      checkLevelUp: () => {
        const state = get();
        if (state.experience >= state.experienceToNextLevel) {
          get().levelUp();
        }
      },
      
      levelUp: () => {
        set((state) => ({
          level: state.level + 1,
          experience: state.experience - state.experienceToNextLevel,
          experienceToNextLevel: getXPForLevel(state.level + 2),
          showLevelUp: true,
        }));
        
        // Add level up bonus
        get().addPoints(POINT_VALUES.level_up, 'level_up');
      },
      
      // Streak Actions
      updateStreak: () => {
        const state = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (!state.lastActivityDate) {
          set({
            currentStreak: 1,
            longestStreak: Math.max(state.longestStreak, 1),
            lastActivityDate: today,
          });
          return;
        }
        
        const lastDate = new Date(state.lastActivityDate);
        lastDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.floor(
          (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        if (diffDays === 0) {
          // Same day, no change needed
          return;
        } else if (diffDays === 1) {
          // Consecutive day
          const newStreak = state.currentStreak + 1;
          set({
            currentStreak: newStreak,
            longestStreak: Math.max(state.longestStreak, newStreak),
            lastActivityDate: today,
          });
        } else {
          // Streak broken
          set({
            currentStreak: 1,
            lastActivityDate: today,
          });
        }
      },
      
      breakStreak: () => set({ currentStreak: 0 }),
      
      // Stats Actions
      incrementTasksCompleted: () => {
        set((state) => ({
          tasksCompleted: state.tasksCompleted + 1
        }));
        get().addPoints(POINT_VALUES.task_completed, 'task_completed');
        get().updateStreak();
        get().updateChallengeProgress('task', 1);
      },
      
      incrementHabitsCompleted: () => {
        set((state) => ({
          habitsCompleted: state.habitsCompleted + 1
        }));
        get().addPoints(POINT_VALUES.habit_completed, 'habit_completed');
        get().updateStreak();
        get().updateChallengeProgress('habit', 1);
      },
      
      addFocusMinutes: (minutes) => {
        set((state) => ({
          focusMinutes: state.focusMinutes + minutes
        }));
        get().addPoints(minutes * POINT_VALUES.focus_session, 'focus_session');
        get().updateChallengeProgress('focus', 1);
      },
      
      // Achievement Actions
      checkAchievements: () => {
        const state = get();
        
        // Check for various achievements
        // These would be more complex in a real app
        
        // First task completed
        if (state.tasksCompleted === 1 && !get().hasBadge('first_task')) {
          get().unlockBadge('first_task');
        }
        
        // 10 tasks completed
        if (state.tasksCompleted >= 10 && !get().hasBadge('task_master_10')) {
          get().unlockBadge('task_master_10');
        }
        
        // 7 day streak
        if (state.currentStreak >= 7 && !get().hasBadge('week_streak')) {
          get().unlockBadge('week_streak');
        }
        
        // 30 day streak
        if (state.currentStreak >= 30 && !get().hasBadge('month_streak')) {
          get().unlockBadge('month_streak');
        }
        
        // Level achievements
        if (state.level >= 5 && !get().hasBadge('level_5')) {
          get().unlockBadge('level_5');
        }
        
        if (state.level >= 10 && !get().hasBadge('level_10')) {
          get().unlockBadge('level_10');
        }
        
        // Focus achievements
        if (state.focusMinutes >= 60 && !get().hasBadge('focus_hour')) {
          get().unlockBadge('focus_hour');
        }
        
        if (state.focusMinutes >= 600 && !get().hasBadge('focus_master')) {
          get().unlockBadge('focus_master');
        }
      },
      
      unlockBadge: (badgeId) => {
        const state = get();
        
        if (get().hasBadge(badgeId)) return;
        
        const badge = state.allBadges.find((b) => b.id === badgeId);
        
        if (!badge) return;
        
        const userBadge: UserBadge = {
          id: `ub-${Date.now()}`,
          userId: '',
          badgeId,
          badge,
          unlockedAt: new Date(),
        };
        
        set({
          unlockedBadges: [...state.unlockedBadges, userBadge],
          newBadges: [...state.newBadges, badge],
        });
        
        get().addPoints(badge.points, 'badge_unlocked');
      },
      
      hasBadge: (badgeId) => {
        const state = get();
        return state.unlockedBadges.some((ub) => ub.badgeId === badgeId);
      },
      
      // Daily Challenge Actions
      generateDailyChallenge: () => {
        const template = challengeTemplates[Math.floor(Math.random() * challengeTemplates.length)];
        
        const challenge: DailyChallenge = {
          id: `dc-${Date.now()}`,
          type: template.type as 'task' | 'habit' | 'focus' | 'special',
          title: template.title,
          description: template.description,
          target: template.target,
          progress: 0,
          points: template.points,
          icon: template.icon,
          date: new Date(),
          completed: false,
        };
        
        set({ dailyChallenge: challenge });
      },
      
      updateChallengeProgress: (type, amount) => {
        set((state) => {
          if (!state.dailyChallenge || state.dailyChallenge.completed) return state;
          
          if (state.dailyChallenge.type === type || 
              (type === 'task' && state.dailyChallenge.type === 'task') ||
              (type === 'habit' && state.dailyChallenge.type === 'habit') ||
              (type === 'focus' && state.dailyChallenge.type === 'focus')) {
            
            const newProgress = state.dailyChallenge.progress + amount;
            const completed = newProgress >= state.dailyChallenge.target;
            
            return {
              dailyChallenge: {
                ...state.dailyChallenge,
                progress: newProgress,
                completed,
              },
            };
          }
          
          return state;
        });
        
        // Check if challenge completed
        const state = get();
        if (state.dailyChallenge?.completed && !state.dailyChallenge.progress) {
          get().completeDailyChallenge();
        }
      },
      
      completeDailyChallenge: () => {
        const state = get();
        if (!state.dailyChallenge || state.dailyChallenge.completed) return;
        
        get().addPoints(state.dailyChallenge.points, 'daily_challenge');
        
        set({
          dailyChallenge: {
            ...state.dailyChallenge,
            completed: true,
          },
        });
      },
      
      // Challenge Actions
      addChallenge: (challenge) => set((state) => ({
        activeChallenges: [...state.activeChallenges, challenge]
      })),
      
      updateChallenge: (id, progress) => set((state) => ({
        activeChallenges: state.activeChallenges.map((c) =>
          c.id === id ? { ...c, progress } : c
        ),
      })),
      
      completeChallenge: (id) => {
        const state = get();
        const challenge = state.activeChallenges.find((c) => c.id === id);
        
        if (challenge) {
          get().addPoints(challenge.reward, 'challenge_completed');
        }
        
        set({
          activeChallenges: state.activeChallenges.map((c) =>
            c.id === id ? { ...c, completed: true, progress: 100 } : c
          ),
        });
      },
      
      // Personal Record Actions
      checkPersonalRecord: (type, value) => {
        const state = get();
        const record = state.personalRecords.find((r) => r.type === type);
        
        if (!record) return true;
        return value > record.value;
      },
      
      updatePersonalRecord: (type, value) => {
        set((state) => {
          const existingIndex = state.personalRecords.findIndex((r) => r.type === type);
          
          if (existingIndex >= 0) {
            const updated = [...state.personalRecords];
            updated[existingIndex] = { type, value, date: new Date() };
            return { personalRecords: updated };
          }
          
          return {
            personalRecords: [
              ...state.personalRecords,
              { type, value, date: new Date() }
            ],
          };
        });
      },
      
      // Notification Actions
      dismissLevelUp: () => set({ showLevelUp: false }),
      
      dismissNewBadges: () => set({ newBadges: [] }),
      
      // Data Loading Actions
      loadAchievement: (achievement) => set({ achievement }),
      
      loadBadges: (badges) => set({ allBadges: badges }),
      
      loadUserBadges: (userBadges) => set({ unlockedBadges: userBadges }),
      
      // Helpers
      getPointsForLevel: (level) => getXPForLevel(level),
      
      getProgressToNextLevel: () => {
        const state = get();
        return Math.round((state.experience / state.experienceToNextLevel) * 100);
      },
      
      getPointsByPeriod: (period) => {
        const state = get();
        switch (period) {
          case 'daily': return state.dailyPoints;
          case 'weekly': return state.weeklyPoints;
          case 'monthly': return state.monthlyPoints;
        }
      },
    }),
    {
      name: 'daily-os-gamification',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        points: state.points,
        dailyPoints: state.dailyPoints,
        weeklyPoints: state.weeklyPoints,
        monthlyPoints: state.monthlyPoints,
        level: state.level,
        experience: state.experience,
        experienceToNextLevel: state.experienceToNextLevel,
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        lastActivityDate: state.lastActivityDate,
        tasksCompleted: state.tasksCompleted,
        habitsCompleted: state.habitsCompleted,
        focusMinutes: state.focusMinutes,
        unlockedBadges: state.unlockedBadges,
        dailyChallenge: state.dailyChallenge,
        activeChallenges: state.activeChallenges,
        personalRecords: state.personalRecords,
      }),
    }
  )
);
