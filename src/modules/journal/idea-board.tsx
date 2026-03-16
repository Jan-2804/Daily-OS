'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, 
  Plus, 
  Search,
  Filter,
  Shuffle,
  ArrowRight,
  Trash2,
  Edit,
  Check,
  X,
  Sparkles,
  Clock,
  Star,
  Target,
  Rocket
} from 'lucide-react';
import { useJournalStore, useTaskStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { Idea } from '@/types';

interface IdeaBoardProps {
  compact?: boolean;
}

const STATUS_CONFIG: Record<Idea['status'], { label: string; color: string; icon: React.ReactNode }> = {
  new: { 
    label: 'Neu', 
    color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    icon: <Sparkles className="w-3 h-3" />
  },
  exploring: { 
    label: 'Erkunden', 
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    icon: <Search className="w-3 h-3" />
  },
  implementing: { 
    label: 'Umsetzen', 
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    icon: <Rocket className="w-3 h-3" />
  },
  completed: { 
    label: 'Fertig', 
    color: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
    icon: <Check className="w-3 h-3" />
  },
  discarded: { 
    label: 'Verworfen', 
    color: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
    icon: <X className="w-3 h-3" />
  },
};

const PRIORITY_CONFIG: Record<Idea['priority'], { label: string; color: string }> = {
  low: { label: 'Niedrig', color: 'text-slate-500' },
  medium: { label: 'Mittel', color: 'text-amber-500' },
  high: { label: 'Hoch', color: 'text-rose-500' },
};

const SOURCE_CONFIG: Record<Idea['source'], { label: string; icon: React.ReactNode }> = {
  spontaneous: { label: 'Spontan', icon: <Sparkles className="w-3 h-3" /> },
  brainstorm: { label: 'Brainstorm', icon: <Lightbulb className="w-3 h-3" /> },
  dream: { label: 'Traum', icon: <Star className="w-3 h-3" /> },
  conversation: { label: 'Gespräch', icon: <Target className="w-3 h-3" /> },
};

export function IdeaBoard({ compact = false }: IdeaBoardProps) {
  const { ideas, addIdea, updateIdea, deleteIdea, getRandomIdea } = useJournalStore();
  const { addTask } = useTaskStore();

  const [newIdea, setNewIdea] = useState('');
  const [newSource, setNewSource] = useState<Idea['source']>('spontaneous');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Idea['status'] | 'all'>('all');
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [showConvertDialog, setShowConvertDialog] = useState(false);
  const [randomIdea, setRandomIdea] = useState<Idea | null>(null);

  const filteredIdeas = useMemo(() => {
    let result = [...ideas];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(i => 
        i.content.toLowerCase().includes(query) ||
        i.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(i => i.status === statusFilter);
    }

    // Sort by date
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return result;
  }, [ideas, searchQuery, statusFilter]);

  const groupedIdeas = useMemo(() => {
    const groups: Record<Idea['status'], Idea[]> = {
      new: [],
      exploring: [],
      implementing: [],
      completed: [],
      discarded: []
    };

    filteredIdeas.forEach(idea => {
      groups[idea.status].push(idea);
    });

    return groups;
  }, [filteredIdeas]);

  const handleAddIdea = () => {
    if (!newIdea.trim()) return;

    addIdea({
      id: `idea-${Date.now()}`,
      userId: '',
      content: newIdea.trim(),
      source: newSource,
      status: 'new',
      priority: 'medium',
      tags: [],
      relatedTaskId: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    setNewIdea('');
  };

  const handleUpdateStatus = (ideaId: string, status: Idea['status']) => {
    updateIdea(ideaId, { status });
  };

  const handleConvertToTask = (idea: Idea) => {
    addTask({
      id: `task-${Date.now()}`,
      userId: '',
      title: idea.content,
      description: `Aus Idee erstellt: ${idea.content}`,
      completed: false,
      completedAt: null,
      dueDate: null,
      dueTime: null,
      startDate: null,
      endDate: null,
      duration: null,
      allDay: true,
      priority: idea.priority === 'high' ? 'high' : idea.priority === 'medium' ? 'medium' : 'low',
      importance: 0,
      categoryId: null,
      category: null,
      folderId: null,
      folder: null,
      status: 'todo',
      isPinned: false,
      isFavorite: false,
      isRecurring: false,
      recurrenceRule: null,
      templateId: null,
      isTemplate: false,
      progress: 0,
      pointsAwarded: 0,
      pointsClaimed: false,
      aiGenerated: false,
      aiSuggestion: null,
      order: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      subtasks: [],
      tags: []
    });

    updateIdea(idea.id, { status: 'implementing', relatedTaskId: `task-${Date.now()}` });
    setShowConvertDialog(false);
  };

  const handleShowRandomIdea = () => {
    const idea = getRandomIdea();
    setRandomIdea(idea || null);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('de-DE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {/* Quick Add */}
        <div className="flex gap-2">
          <Input
            value={newIdea}
            onChange={(e) => setNewIdea(e.target.value)}
            placeholder="Neue Idee..."
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleAddIdea()}
          />
          <Button 
            size="sm" 
            onClick={handleAddIdea}
            disabled={!newIdea.trim()}
            className="bg-amber-500 hover:bg-amber-600"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Count */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {ideas.filter(i => i.status !== 'discarded').length} Ideen
          </span>
          <Button variant="ghost" size="sm" onClick={handleShowRandomIdea}>
            <Shuffle className="w-4 h-4 mr-1" />
            Zufällig
          </Button>
        </div>

        {/* Random Idea */}
        {randomIdea && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <p className="text-sm">{randomIdea.content}</p>
            <div className="flex justify-between items-center mt-2">
              <Badge variant="secondary" className="text-xs">
                {STATUS_CONFIG[randomIdea.status].label}
              </Badge>
              <Button size="sm" variant="ghost" onClick={() => setRandomIdea(null)}>
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Ideen-Board
          </CardTitle>
          <Button variant="outline" size="sm" onClick={handleShowRandomIdea}>
            <Shuffle className="w-4 h-4 mr-2" />
            Zufällige Idee
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Random Idea Display */}
        <AnimatePresence>
          {randomIdea && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                      Zufällige Idee
                    </span>
                  </div>
                  <p className="text-sm">{randomIdea.content}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary" className={cn("text-xs", STATUS_CONFIG[randomIdea.status].color)}>
                      {STATUS_CONFIG[randomIdea.status].icon}
                      <span className="ml-1">{STATUS_CONFIG[randomIdea.status].label}</span>
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setRandomIdea(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add New Idea */}
        <div className="space-y-2">
          <Textarea
            value={newIdea}
            onChange={(e) => setNewIdea(e.target.value)}
            placeholder="Hast du eine neue Idee?"
            className="resize-none"
            rows={2}
          />
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {Object.entries(SOURCE_CONFIG).map(([key, config]) => (
                <Button
                  key={key}
                  variant={newSource === key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setNewSource(key as Idea['source'])}
                  className="h-7 text-xs"
                >
                  {config.icon}
                  <span className="ml-1 hidden sm:inline">{config.label}</span>
                </Button>
              ))}
            </div>
            <Button 
              onClick={handleAddIdea}
              disabled={!newIdea.trim()}
              className="bg-amber-500 hover:bg-amber-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Hinzufügen
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ideen durchsuchen..."
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as Idea['status'] | 'all')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle</SelectItem>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <SelectItem key={key} value={key}>
                  <div className="flex items-center gap-2">
                    {config.icon}
                    {config.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 overflow-x-auto">
          {(['new', 'exploring', 'implementing', 'completed'] as Idea['status'][]).map((status) => (
            <div key={status} className="min-w-48">
              <div className="flex items-center justify-between mb-2">
                <h4 className={cn("text-sm font-medium flex items-center gap-2", STATUS_CONFIG[status].color)}>
                  {STATUS_CONFIG[status].icon}
                  {STATUS_CONFIG[status].label}
                </h4>
                <Badge variant="secondary" className="text-xs">
                  {groupedIdeas[status].length}
                </Badge>
              </div>
              <div className="space-y-2">
                <AnimatePresence>
                  {groupedIdeas[status].map((idea, index) => (
                    <motion.div
                      key={idea.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05 }}
                      className="group p-3 rounded-lg border bg-card hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm flex-1">{idea.content}</p>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100">
                              <Edit className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleConvertToTask(idea)}>
                              <ArrowRight className="w-4 h-4 mr-2" />
                              Zur Aufgabe
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {status !== 'new' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(idea.id, 'new')}>
                                Als Neu markieren
                              </DropdownMenuItem>
                            )}
                            {status !== 'exploring' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(idea.id, 'exploring')}>
                                Erkunden
                              </DropdownMenuItem>
                            )}
                            {status !== 'implementing' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(idea.id, 'implementing')}>
                                Umsetzen
                              </DropdownMenuItem>
                            )}
                            {status !== 'completed' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(idea.id, 'completed')}>
                                Fertig
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => deleteIdea(idea.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Löschen
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <span>{formatDate(idea.createdAt)}</span>
                        <span className={PRIORITY_CONFIG[idea.priority].color}>
                          {PRIORITY_CONFIG[idea.priority].label}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {groupedIdeas[status].length === 0 && (
                  <div className="text-center py-4 text-xs text-muted-foreground">
                    Keine Ideen
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-2 pt-4 border-t">
          {Object.entries(STATUS_CONFIG).map(([key, config]) => (
            <div key={key} className="text-center">
              <div className="text-lg font-bold">{groupedIdeas[key as Idea['status']].length}</div>
              <div className="text-xs text-muted-foreground">{config.label}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
