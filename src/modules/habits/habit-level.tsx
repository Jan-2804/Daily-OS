'use client';

import { motion } from 'framer-motion';
import { 
  Trophy, 
  Star, 
  Crown, 
  Zap, 
  Target,
  Award,
  Medal,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// Level configuration
const LEVEL_CONFIG = {
  // XP required for each level (cumulative)
  getXPForLevel: (level: number) => Math.floor(100 * Math.pow(level, 1.5)),
  
  // Level titles
  getLevelTitle: (level: number): string => {
    if (level < 5) return 'Anfänger';
    if (level < 10) return 'Fortgeschritten';
    if (level < 20) return 'Experte';
    if (level < 30) return 'Meister';
    if (level < 50) return 'Legendär';
    return 'Unbezwingbar';
  },
  
  // Level icons
  getLevelIcon: (level: number): React.ReactNode => {
    if (level < 5) return <Target className="w-4 h-4" />;
    if (level < 10) return <Star className="w-4 h-4" />;
    if (level < 20) return <Award className="w-4 h-4" />;
    if (level < 30) return <Medal className="w-4 h-4" />;
    if (level < 50) return <Crown className="w-4 h-4" />;
    return <Sparkles className="w-4 h-4" />;
  },
  
  // Level colors
  getLevelColor: (level: number): string => {
    if (level < 5) return '#6B7280'; // gray
    if (level < 10) return '#10B981'; // emerald
    if (level < 20) return '#3B82F6'; // blue
    if (level < 30) return '#8B5CF6'; // violet
    if (level < 50) return '#F59E0B'; // amber
    return '#EC4899'; // pink
  },
};

// Level rewards
const LEVEL_REWARDS: Record<number, { type: string; value: string | number; icon: React.ReactNode }> = {
  5: { type: 'badge', value: '🔥 Habit-Starter', icon: <Flame className="w-4 h-4" /> },
  10: { type: 'points', value: 100, icon: <Zap className="w-4 h-4" /> },
  15: { type: 'badge', value: '⭐ Habit-Profi', icon: <Star className="w-4 h-4" /> },
  20: { type: 'points', value: 250, icon: <Zap className="w-4 h-4" /> },
  25: { type: 'badge', value: '🏆 Habit-Experte', icon: <Trophy className="w-4 h-4" /> },
  30: { type: 'points', value: 500, icon: <Zap className="w-4 h-4" /> },
  50: { type: 'badge', value: '👑 Habit-Meister', icon: <Crown className="w-4 h-4" /> },
};

// Import Flame for LEVEL_REWARDS
import { Flame } from 'lucide-react';

interface HabitLevelProps {
  level: number;
  experience: number;
  color?: string;
  showRewards?: boolean;
  compact?: boolean;
}

export function HabitLevel({ 
  level, 
  experience, 
  color,
  showRewards = true,
  compact = false 
}: HabitLevelProps) {
  // Calculate XP progress
  const currentLevelXP = LEVEL_CONFIG.getXPForLevel(level);
  const nextLevelXP = LEVEL_CONFIG.getXPForLevel(level + 1);
  const xpInCurrentLevel = experience - currentLevelXP;
  const xpNeededForNextLevel = nextLevelXP - currentLevelXP;
  const progress = Math.min(100, (xpInCurrentLevel / xpNeededForNextLevel) * 100);
  
  const title = LEVEL_CONFIG.getLevelTitle(level);
  const icon = LEVEL_CONFIG.getLevelIcon(level);
  const levelColor = color || LEVEL_CONFIG.getLevelColor(level);
  
  // Check for available rewards
  const nextReward = Object.entries(LEVEL_REWARDS)
    .find(([lvl]) => parseInt(lvl) > level)
    ?.[1];
  
  const lastUnlockedReward = Object.entries(LEVEL_REWARDS)
    .filter(([lvl]) => parseInt(lvl) <= level)
    .pop();

  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-2">
              <div 
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${levelColor}20`, color: levelColor }}
              >
                {icon}
              </div>
              <span className="text-sm font-medium" style={{ color: levelColor }}>
                Lv.{level}
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-center">
              <div className="font-semibold">{title}</div>
              <div className="text-xs text-gray-400">
                {xpInCurrentLevel} / {xpNeededForNextLevel} XP
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <div className="space-y-3">
      {/* Level Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${levelColor}20`, color: levelColor }}
          >
            {icon}
          </motion.div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg" style={{ color: levelColor }}>
                Level {level}
              </span>
              <Badge variant="outline" className="text-xs" style={{ 
                borderColor: levelColor, 
                color: levelColor 
              }}>
                {title}
              </Badge>
            </div>
          </div>
        </div>
        
        {/* XP Counter */}
        <div className="text-right">
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {xpInCurrentLevel} XP
          </div>
          <div className="text-xs text-gray-500">
            / {xpNeededForNextLevel} zum nächsten Level
          </div>
        </div>
      </div>

      {/* XP Progress Bar */}
      <div className="relative">
        <Progress 
          value={progress} 
          className="h-2.5"
          style={{
            // @ts-expect-error CSS custom property
            '--progress-background': levelColor
          }}
        />
        {progress > 10 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="text-xs font-medium text-white drop-shadow">
              {Math.round(progress)}%
            </span>
          </motion.div>
        )}
      </div>

      {/* Rewards Section */}
      {showRewards && (
        <div className="flex items-center gap-2 mt-3">
          {/* Last Unlocked Reward */}
          {lastUnlockedReward && (
            <Badge 
              variant="secondary"
              className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 gap-1"
            >
              <Trophy className="w-3 h-3" />
              Freigeschaltet: {lastUnlockedReward[1].value}
            </Badge>
          )}
          
          {/* Next Reward */}
          {nextReward && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge 
                    variant="outline"
                    className="gap-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    {nextReward.icon}
                    Nächste Belohnung
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-center">
                    <div className="font-semibold">{nextReward.value}</div>
                    <div className="text-xs text-gray-400">
                      Typ: {nextReward.type === 'badge' ? 'Abzeichen' : 'Punkte'}
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      )}
    </div>
  );
}

// Achievement Progress Component
interface AchievementProgressProps {
  achievements: Array<{
    id: string;
    name: string;
    description: string;
    progress: number;
    target: number;
    icon: React.ReactNode;
  }>;
}

export function AchievementProgress({ achievements }: AchievementProgressProps) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <Award className="w-4 h-4" />
        Achievements
      </h4>
      
      <div className="space-y-2">
        {achievements.map((achievement) => {
          const progressPercent = (achievement.progress / achievement.target) * 100;
          
          return (
            <div 
              key={achievement.id}
              className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                {achievement.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {achievement.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {achievement.progress}/{achievement.target}
                  </span>
                </div>
                <Progress value={progressPercent} className="h-1.5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Level Up Animation Component
interface LevelUpAnimationProps {
  level: number;
  isVisible: boolean;
  onClose: () => void;
}

export function LevelUpAnimation({ level, isVisible, onClose }: LevelUpAnimationProps) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 15, stiffness: 300 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-2xl text-center max-w-sm mx-4"
      >
        <motion.div
          animate={{ 
            rotate: [0, 10, -10, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center"
        >
          <Crown className="w-12 h-12 text-white" />
        </motion.div>
        
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-bold text-gray-900 dark:text-white mb-2"
        >
          Level Up!
        </motion.h2>
        
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-lg text-gray-600 dark:text-gray-400 mb-4"
        >
          Du bist jetzt <span className="font-bold text-amber-500">Level {level}</span>
        </motion.p>
        
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-gray-500 mb-6"
        >
          {LEVEL_CONFIG.getLevelTitle(level)}
        </motion.p>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg font-medium hover:from-amber-600 hover:to-amber-700 transition-colors"
          >
            Großartig!
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export { LEVEL_CONFIG, LEVEL_REWARDS };
