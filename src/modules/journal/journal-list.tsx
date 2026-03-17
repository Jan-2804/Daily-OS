'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Calendar,
  SortAsc,
  SortDesc,
  Star,
  Sun,
  Cloud,
  CloudRain,
  Moon,
  ChevronLeft,
  ChevronRight,
  FileText,
  Eye,
  Trash2
} from 'lucide-react';
import { useJournalStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Journal, Mood } from '@/types';

interface JournalListProps {
  onSelectJournal?: (journal: Journal) => void;
  compact?: boolean;
}

const MOOD_ICONS: Record<Mood, { icon: React.ReactNode; color: string }> = {
  great: { icon: <Star className="w-4 h-4" />, color: 'text-amber-500' },
  good: { icon: <Sun className="w-4 h-4" />, color: 'text-emerald-500' },
  okay: { icon: <Cloud className="w-4 h-4" />, color: 'text-slate-500' },
  bad: { icon: <CloudRain className="w-4 h-4" />, color: 'text-violet-500' },
  terrible: { icon: <Moon className="w-4 h-4" />, color: 'text-rose-500' },
};

const ITEMS_PER_PAGE = 10;

export function JournalList({ onSelectJournal, compact = false }: JournalListProps) {
  const { journals, deleteJournal } = useJournalStore();

  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<Mood | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const filteredJournals = useMemo(() => {
    let result = [...journals];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(j => 
        j.content?.toLowerCase().includes(searchLower) ||
        j.dailyQuestion?.toLowerCase().includes(searchLower) ||
        j.dailyAnswer?.toLowerCase().includes(searchLower) ||
        j.highlight?.toLowerCase().includes(searchLower)
      );
    }

    // Mood filter
    if (moodFilter !== 'all') {
      result = result.filter(j => j.mood === moodFilter);
    }

    // Month filter
    if (selectedMonth) {
      result = result.filter(j => {
        const journalMonth = new Date(j.date).toISOString().slice(0, 7);
        return journalMonth === selectedMonth;
      });
    }

    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [journals, search, moodFilter, sortOrder, selectedMonth]);

  const paginatedJournals = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredJournals.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredJournals, currentPage]);

  const totalPages = Math.ceil(filteredJournals.length / ITEMS_PER_PAGE);

  // Get unique months for filter
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    journals.forEach(j => {
      const month = new Date(j.date).toISOString().slice(0, 7);
      months.add(month);
    });
    return Array.from(months).sort().reverse();
  }, [journals]);

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('de-DE', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getPreview = (content: string, maxLength: number = 150) => {
    const stripped = content.replace(/[#*_`]/g, '');
    if (stripped.length <= maxLength) return stripped;
    return stripped.slice(0, maxLength).trim() + '...';
  };

  if (compact) {
    return (
      <div className="space-y-2">
        {paginatedJournals.slice(0, 3).map((journal) => (
          <button
            key={journal.id}
            onClick={() => onSelectJournal?.(journal)}
            className="w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {journal.mood && MOOD_ICONS[journal.mood] && (
                  <span className={MOOD_ICONS[journal.mood].color}>
                    {MOOD_ICONS[journal.mood].icon}
                  </span>
                )}
                <span className="text-sm font-medium">
                  {formatDate(journal.date)}
                </span>
              </div>
              {journal.highlight && (
                <Badge variant="secondary" className="text-xs">
                  <Star className="w-3 h-3 mr-1" />
                  Highlight
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {getPreview(journal.content, 80)}
            </p>
          </button>
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-500" />
          Journal-Einträge
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Journale durchsuchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={moodFilter} onValueChange={(v) => setMoodFilter(v as Mood | 'all')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Mood" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Moods</SelectItem>
              {Object.entries(MOOD_ICONS).map(([mood, { icon, color }]) => (
                <SelectItem key={mood} value={mood}>
                  <div className="flex items-center gap-2">
                    <span className={color}>{icon}</span>
                    <span className="capitalize">{mood}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select 
            value={selectedMonth || 'all'} 
            onValueChange={(v) => setSelectedMonth(v === 'all' ? null : v)}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Monat" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Monate</SelectItem>
              {availableMonths.map((month) => (
                <SelectItem key={month} value={month}>
                  {new Date(month + '-01').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setSortOrder(s => s === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'desc' ? <SortDesc className="w-4 h-4" /> : <SortAsc className="w-4 h-4" />}
          </Button>
        </div>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          {filteredJournals.length} Einträge gefunden
        </div>

        {/* Journal List */}
        <div className="space-y-2">
          <AnimatePresence>
            {paginatedJournals.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8 text-muted-foreground"
              >
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Keine Journal-Einträge gefunden</p>
              </motion.div>
            ) : (
              paginatedJournals.map((journal, index) => (
                <motion.div
                  key={journal.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative"
                >
                  <div 
                    className="p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => onSelectJournal?.(journal)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Header */}
                        <div className="flex items-center gap-2 mb-2">
                          {journal.mood && MOOD_ICONS[journal.mood] && (
                            <span className={cn("p-1 rounded-full bg-muted", MOOD_ICONS[journal.mood].color)}>
                              {MOOD_ICONS[journal.mood].icon}
                            </span>
                          )}
                          <span className="text-sm font-medium">
                            {formatDate(journal.date)}
                          </span>
                          {journal.highlight && (
                            <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              <Star className="w-3 h-3 mr-1" />
                              {journal.highlightType === 'achievement' ? 'Erfolg' :
                               journal.highlightType === 'memory' ? 'Erinnerung' :
                               journal.highlightType === 'insight' ? 'Erkenntnis' : 'Meilenstein'}
                            </Badge>
                          )}
                        </div>

                        {/* Content Preview */}
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {getPreview(journal.content)}
                        </p>

                        {/* Daily Question */}
                        {journal.dailyAnswer && (
                          <div className="mt-2 p-2 rounded bg-muted/50 text-xs">
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                              {journal.dailyQuestion}
                            </span>
                            <p className="text-muted-foreground mt-1 line-clamp-1">
                              {journal.dailyAnswer}
                            </p>
                          </div>
                        )}

                        {/* Photos indicator */}
                        {journal.photos && journal.photos.length > 0 && (
                          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            {journal.photos.length} Foto{journal.photos.length > 1 ? 's' : ''}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectJournal?.(journal);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteJournal(journal.id);
                          }}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Zurück
            </Button>
            <span className="text-sm text-muted-foreground">
              Seite {currentPage} von {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              Weiter
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
