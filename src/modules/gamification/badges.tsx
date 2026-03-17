'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Award, 
  Lock, 
  Star,
  Sparkles,
  Crown,
  Shield,
  Zap,
  Heart,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGamificationStore } from '@/stores/gamification-store';
import type { Badge as BadgeType, AchievementRarity } from '@/types';

// All available badges
const allBadges: (BadgeType & { unlocked?: boolean; unlockedAt?: Date })[] = [
  // Task badges
  { id: 'first_task', name: 'Erste Schritte', description: 'Schließe deine erste Aufgabe ab', icon: '🚀', points: 10, rarity: 'common', category: 'tasks' },
  { id: 'task_master_10', name: 'Aufgaben-Starter', description: 'Schließe 10 Aufgaben ab', icon: '📋', points: 50, rarity: 'common', category: 'tasks' },
  { id: 'task_master_50', name: 'Aufgaben-Profi', description: 'Schließe 50 Aufgaben ab', icon: '✅', points: 150, rarity: 'rare', category: 'tasks' },
  { id: 'task_master_100', name: 'Aufgaben-Meister', description: 'Schließe 100 Aufgaben ab', icon: '🏆', points: 300, rarity: 'epic', category: 'tasks' },
  
  // Habit badges
  { id: 'habit_starter', name: 'Gewohnheits-Bildner', description: 'Schließe ein Habit ab', icon: '🌱', points: 20, rarity: 'common', category: 'habits' },
  { id: 'week_streak', name: 'Wochen-Krieger', description: '7 Tage Streak', icon: '🔥', points: 50, rarity: 'common', category: 'habits' },
  { id: 'month_streak', name: 'Monats-Champion', description: '30 Tage Streak', icon: '💪', points: 200, rarity: 'rare', category: 'habits' },
  { id: 'habit_legend', name: 'Habit-Legende', description: '100 Tage Streak', icon: '👑', points: 1000, rarity: 'legendary', category: 'habits' },
  
  // Focus badges
  { id: 'focus_hour', name: 'Fokus-Starter', description: '1 Stunde Fokus', icon: '⏰', points: 30, rarity: 'common', category: 'focus' },
  { id: 'focus_master', name: 'Fokus-Profi', description: '10 Stunden Fokus', icon: '🧘', points: 150, rarity: 'rare', category: 'focus' },
  { id: 'deep_work', name: 'Deep Work', icon: '🎯', description: '100 Stunden Fokus', points: 500, rarity: 'epic', category: 'focus' },
  
  // Level badges
  { id: 'level_5', name: 'Aufsteiger', description: 'Erreiche Level 5', icon: '⬆️', points: 50, rarity: 'common', category: 'tasks' },
  { id: 'level_10', name: 'Veteran', description: 'Erreiche Level 10', icon: '🎖️', points: 150, rarity: 'rare', category: 'tasks' },
  { id: 'level_25', name: 'Elite', description: 'Erreiche Level 25', icon: '🌟', points: 400, rarity: 'epic', category: 'tasks' },
  { id: 'level_50', name: 'Legende', description: 'Erreiche Level 50', icon: '💎', points: 1000, rarity: 'legendary', category: 'tasks' },
  
  // Special badges
  { id: 'early_bird', name: 'Frühaufsteher', description: 'Aufgabe vor 7 Uhr', icon: '🌅', points: 100, rarity: 'rare', category: 'habits' },
  { id: 'night_owl', name: 'Nachteule', description: 'Aufgabe nach Mitternacht', icon: '🦉', points: 100, rarity: 'rare', category: 'habits' },
  { id: 'perfectionist', name: 'Perfektionist', description: '100% Tages-Score', icon: '💯', points: 200, rarity: 'epic', category: 'habits' },
  { id: 'dedicated', name: 'Engagiert', description: '30 Tage aktiv', icon: '❤️', points: 300, rarity: 'epic', category: 'habits' },
];

// Rarity colors and effects
const rarityConfig: Record<AchievementRarity, { 
  gradient: string; 
  border: string; 
  glow: string;
  badge: string;
}> = {
  common: {
    gradient: 'from-gray-400 to-gray-500',
    border: 'border-gray-300',
    glow: '',
    badge: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  },
  rare: {
    gradient: 'from-emerald-400 to-teal-500',
    border: 'border-emerald-400',
    glow: 'shadow-lg shadow-emerald-500/30',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  },
  epic: {
    gradient: 'from-purple-400 to-pink-500',
    border: 'border-purple-400',
    glow: 'shadow-xl shadow-purple-500/40',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  },
  legendary: {
    gradient: 'from-amber-400 via-orange-500 to-red-500',
    border: 'border-amber-400',
    glow: 'shadow-2xl shadow-amber-500/50',
    badge: 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 dark:from-amber-900/30 dark:to-orange-900/30 dark:text-amber-400',
  },
};

interface BadgeDetailModalProps {
  badge: BadgeType | null;
  isOpen: boolean;
  onClose: () => void;
  isUnlocked: boolean;
}

function BadgeDetailModal({ badge, isOpen, onClose, isUnlocked }: BadgeDetailModalProps) {
  if (!badge) return null;

  const config = rarityConfig[badge.rarity];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Badge Details</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center py-6">
          {/* Badge Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className={cn(
              "w-24 h-24 rounded-2xl flex items-center justify-center text-5xl mb-4",
              "bg-gradient-to-br",
              config.gradient,
              config.glow
            )}
          >
            {isUnlocked ? badge.icon : <Lock className="w-10 h-10 text-white" />}
          </motion.div>

          {/* Badge Name */}
          <h3 className="text-xl font-bold mb-2">{badge.name}</h3>
          
          {/* Rarity Badge */}
          <Badge className={cn("mb-3", config.badge)}>
            {badge.rarity === 'common' && 'Gewöhnlich'}
            {badge.rarity === 'rare' && 'Selten'}
            {badge.rarity === 'epic' && 'Episch'}
            {badge.rarity === 'legendary' && 'Legendär'}
          </Badge>

          {/* Description */}
          <p className="text-gray-500 dark:text-gray-400 text-center mb-4">
            {badge.description}
          </p>

          {/* Points */}
          <div className="flex items-center gap-2 text-lg">
            <Star className="w-5 h-5 text-amber-500" />
            <span className="font-semibold">{badge.points} XP</span>
          </div>

          {/* Status */}
          <div className={cn(
            "mt-4 px-4 py-2 rounded-full text-sm font-medium",
            isUnlocked 
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
          )}>
            {isUnlocked ? '✅ Freigeschaltet' : '🔒 Noch nicht freigeschaltet'}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface BadgesProps {
  compact?: boolean;
}

export function Badges({ compact = false }: BadgesProps) {
  const { unlockedBadges } = useGamificationStore();
  const [selectedBadge, setSelectedBadge] = useState<BadgeType | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const badgesPerPage = compact ? 6 : 12;

  const unlockedIds = new Set(unlockedBadges.map(b => b.badgeId));
  const totalUnlocked = unlockedBadges.length;
  const totalPages = Math.ceil(allBadges.length / badgesPerPage);

  const paginatedBadges = allBadges.slice(
    currentPage * badgesPerPage,
    (currentPage + 1) * badgesPerPage
  );

  // Badge grid animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    show: { opacity: 1, scale: 1 },
  };

  return (
    <>
      <Card className={compact ? 'p-0' : ''}>
        <CardHeader className={compact ? 'p-3' : ''}>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Badges</span>
            </div>
            <Badge variant="secondary">
              {totalUnlocked}/{allBadges.length}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className={compact ? 'p-3 pt-0' : ''}>
          {/* Collection Progress */}
          <div className="mb-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Sammlung</span>
              <span className="font-medium">{Math.round((totalUnlocked / allBadges.length) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(totalUnlocked / allBadges.length) * 100}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
              />
            </div>
          </div>

          {/* Rarity Summary */}
          <div className="flex justify-center gap-4 mb-4">
            {(['common', 'rare', 'epic', 'legendary'] as AchievementRarity[]).map((rarity) => {
              const count = allBadges.filter(b => b.rarity === rarity && unlockedIds.has(b.id)).length;
              const total = allBadges.filter(b => b.rarity === rarity).length;
              return (
                <div key={rarity} className="text-center">
                  <div className={cn(
                    "text-lg font-bold",
                    rarity === 'legendary' && 'text-amber-500',
                    rarity === 'epic' && 'text-purple-500',
                    rarity === 'rare' && 'text-emerald-500',
                    rarity === 'common' && 'text-gray-500'
                  )}>
                    {count}/{total}
                  </div>
                  <div className="text-xs text-gray-400 capitalize">{rarity}</div>
                </div>
              );
            })}
          </div>

          {/* Badge Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-3 sm:grid-cols-4 gap-3"
          >
            {paginatedBadges.map((badge) => {
              const isUnlocked = unlockedIds.has(badge.id);
              const config = rarityConfig[badge.rarity];

              return (
                <motion.button
                  key={badge.id}
                  variants={itemVariants}
                  whileHover={{ scale: 1.1, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedBadge(badge)}
                  className={cn(
                    "relative aspect-square rounded-xl flex items-center justify-center text-2xl",
                    "border-2 transition-all",
                    isUnlocked 
                      ? cn("bg-gradient-to-br", config.gradient, config.border, config.glow)
                      : "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  )}
                >
                  {isUnlocked ? (
                    badge.icon
                  ) : (
                    <Lock className="w-6 h-6 text-gray-400" />
                  )}

                  {/* Rarity indicator */}
                  {isUnlocked && badge.rarity === 'legendary' && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 rounded-xl border-2 border-amber-400/50"
                    />
                  )}
                </motion.button>
              );
            })}
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-gray-500">
                {currentPage + 1} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage === totalPages - 1}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Badge Detail Modal */}
      <BadgeDetailModal
        badge={selectedBadge}
        isOpen={selectedBadge !== null}
        onClose={() => setSelectedBadge(null)}
        isUnlocked={selectedBadge ? unlockedIds.has(selectedBadge.id) : false}
      />
    </>
  );
}
