'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Plus, 
  X,
  Calendar,
  Filter,
  User,
  Package,
  Clock,
  Trophy,
  Lightbulb,
  Sparkles,
  ChevronDown,
  ChevronUp,
  History
} from 'lucide-react';
import { useJournalStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { GratitudeEntry } from '@/types';

interface GratitudeListProps {
  compact?: boolean;
}

const CATEGORIES = [
  { value: 'person', label: 'Person', icon: <User className="w-4 h-4" />, color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' },
  { value: 'thing', label: 'Ding', icon: <Package className="w-4 h-4" />, color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  { value: 'moment', label: 'Moment', icon: <Clock className="w-4 h-4" />, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  { value: 'achievement', label: 'Erfolg', icon: <Trophy className="w-4 h-4" />, color: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' },
  { value: 'opportunity', label: 'Möglichkeit', icon: <Lightbulb className="w-4 h-4" />, color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400' },
];

export function GratitudeList({ compact = false }: GratitudeListProps) {
  const { gratitudeEntries, addGratitudeEntry } = useJournalStore();

  const [newEntry, setNewEntry] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | 'all'>('all');
  const [showHistory, setShowHistory] = useState(false);
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

  const todayEntries = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return gratitudeEntries.filter(e => {
      const entryDate = new Date(e.date);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === today.getTime();
    });
  }, [gratitudeEntries]);

  const pastEntries = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let filtered = gratitudeEntries.filter(e => {
      const entryDate = new Date(e.date);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() < today.getTime();
    });

    if (filterCategory !== 'all') {
      filtered = filtered.filter(e => e.category === filterCategory);
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [gratitudeEntries, filterCategory]);

  // Get entries from exactly one year ago
  const oneYearAgoEntries = useMemo(() => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    oneYearAgo.setHours(0, 0, 0, 0);
    
    const oneYearAgoEnd = new Date(oneYearAgo);
    oneYearAgoEnd.setHours(23, 59, 59, 999);

    return gratitudeEntries.filter(e => {
      const entryDate = new Date(e.date);
      return entryDate >= oneYearAgo && entryDate <= oneYearAgoEnd;
    });
  }, [gratitudeEntries]);

  const handleAddEntry = () => {
    if (!newEntry.trim()) return;

    addGratitudeEntry({
      id: `gratitude-${Date.now()}`,
      userId: '',
      date: new Date(),
      content: newEntry.trim(),
      category: selectedCategory as GratitudeEntry['category'],
      createdAt: new Date()
    });

    setNewEntry('');
    setSelectedCategory(null);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('de-DE', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getCategoryConfig = (category: string | null) => {
    return CATEGORIES.find(c => c.value === category) || CATEGORIES[1]; // Default to 'thing'
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {/* Quick Add */}
        <div className="flex gap-2">
          <Textarea
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            placeholder="Wofür bist du dankbar?"
            className="resize-none min-h-0 h-9"
            rows={1}
          />
          <Button 
            size="sm" 
            onClick={handleAddEntry}
            disabled={!newEntry.trim()}
            className="bg-rose-500 hover:bg-rose-600"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Today's Count */}
        <div className="flex items-center gap-2 text-sm">
          <Heart className="w-4 h-4 text-rose-500" />
          <span>{todayEntries.length} Dankbarkeiten heute</span>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500" />
          Dankbarkeits-Liste
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Entry */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <Textarea
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
              placeholder="Wofür bist du heute dankbar?"
              className="resize-none"
              rows={2}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-1 flex-wrap">
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat.value}
                  variant={selectedCategory === cat.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat.value)}
                  className={cn(
                    "h-7 text-xs",
                    selectedCategory === cat.value && cat.color
                  )}
                >
                  {cat.icon}
                  <span className="ml-1 hidden sm:inline">{cat.label}</span>
                </Button>
              ))}
            </div>
            <Button 
              onClick={handleAddEntry}
              disabled={!newEntry.trim()}
              className="bg-rose-500 hover:bg-rose-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Hinzufügen
            </Button>
          </div>
        </div>

        {/* Today's Entries */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Heute ({todayEntries.length})
          </h4>
          <div className="space-y-2">
            <AnimatePresence>
              {todayEntries.map((entry, index) => {
                const catConfig = getCategoryConfig(entry.category);
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <div className="flex items-start gap-3">
                      <Heart className="w-4 h-4 text-rose-500 mt-1 flex-shrink-0 fill-rose-500" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{entry.content}</p>
                        {entry.category && (
                          <Badge variant="secondary" className={cn("mt-2 text-xs", catConfig.color)}>
                            {catConfig.icon}
                            <span className="ml-1">{catConfig.label}</span>
                          </Badge>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {todayEntries.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Noch keine Einträge für heute
              </p>
            )}
          </div>
        </div>

        {/* One Year Ago */}
        {oneYearAgoEntries.length > 0 && (
          <div className="p-4 rounded-lg bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800">
            <h4 className="text-sm font-medium flex items-center gap-2 text-violet-700 dark:text-violet-400 mb-3">
              <History className="w-4 h-4" />
              Vor einem Jahr warst du dankbar für:
            </h4>
            <div className="space-y-2">
              {oneYearAgoEntries.map((entry) => (
                <div key={entry.id} className="flex items-start gap-2 text-sm">
                  <Heart className="w-3 h-3 text-violet-500 mt-1 flex-shrink-0" />
                  <span>{entry.content}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        <div className="space-y-3">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center justify-between w-full text-sm font-medium"
          >
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              Vergangene Einträge ({pastEntries.length})
            </span>
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                {/* Filter */}
                <div className="mb-3">
                  <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Kategorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle Kategorien</SelectItem>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          <div className="flex items-center gap-2">
                            {cat.icon}
                            {cat.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* List */}
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {pastEntries.map((entry) => {
                    const catConfig = getCategoryConfig(entry.category);
                    return (
                      <div
                        key={entry.id}
                        className="p-2 rounded-lg bg-muted/50 text-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="line-clamp-2">{entry.content}</p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <span>{formatDate(entry.date)}</span>
                              {entry.category && (
                                <Badge variant="secondary" className={cn("text-xs", catConfig.color)}>
                                  {catConfig.label}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {pastEntries.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Keine vergangenen Einträge
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
