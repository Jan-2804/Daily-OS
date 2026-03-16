'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  X,
  Calendar,
  Flag,
  Folder,
  Tag as TagIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  ListTodo,
} from 'lucide-react';
import { useTaskStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { Category, Tag, TaskPriority, TaskStatus } from '@/types';
import { cn } from '@/lib/utils';

interface TaskFiltersProps {
  categories?: Category[];
  tags?: Tag[];
  className?: string;
}

const priorityOptions: { value: TaskPriority | 'all'; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'all', label: 'Alle Prioritäten', icon: <Flag className="h-4 w-4" />, color: 'text-muted-foreground' },
  { value: 'low', label: 'Niedrig', icon: <Flag className="h-4 w-4" />, color: 'text-green-500' },
  { value: 'medium', label: 'Mittel', icon: <Flag className="h-4 w-4" />, color: 'text-yellow-500' },
  { value: 'high', label: 'Hoch', icon: <Flag className="h-4 w-4" />, color: 'text-orange-500' },
  { value: 'urgent', label: 'Dringend', icon: <AlertCircle className="h-4 w-4" />, color: 'text-red-500' },
];

const statusOptions: { value: TaskStatus | 'all'; label: string; icon: React.ReactNode }[] = [
  { value: 'all', label: 'Alle Status', icon: <ListTodo className="h-4 w-4" /> },
  { value: 'todo', label: 'Zu erledigen', icon: <ListTodo className="h-4 w-4" /> },
  { value: 'in_progress', label: 'In Bearbeitung', icon: <Clock className="h-4 w-4" /> },
  { value: 'completed', label: 'Erledigt', icon: <CheckCircle2 className="h-4 w-4" /> },
];

export function TaskFilters({ categories = [], tags = [], className }: TaskFiltersProps) {
  const { filters, setFilters, clearFilters, sortBy, sortOrder, setSort } = useTaskStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [localSearch, setLocalSearch] = useState(filters.searchQuery || '');

  // Fetch categories and tags if not provided
  const [fetchedCategories, setFetchedCategories] = useState<Category[]>(categories);
  const [fetchedTags, setFetchedTags] = useState<Tag[]>(tags);

  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, tagRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/tags'),
        ]);
        const catData = await catRes.json();
        const tagData = await tagRes.json();
        if (catData.success) setFetchedCategories(catData.data);
        if (tagData.success) setFetchedTags(tagData.data);
      } catch (error) {
        console.error('Error fetching filter data:', error);
      }
    }
    if (categories.length === 0 || tags.length === 0) {
      fetchData();
    }
  }, [categories.length, tags.length]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ searchQuery: localSearch || undefined });
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, setFilters]);

  const hasActiveFilters = 
    (filters.priority && filters.priority.length > 0) ||
    (filters.status && filters.status.length > 0) ||
    filters.categoryId ||
    (filters.tags && filters.tags.length > 0) ||
    filters.dueDateFrom ||
    filters.dueDateTo ||
    localSearch;

  const activeFilterCount = [
    filters.priority?.length || 0,
    filters.status?.length || 0,
    filters.categoryId ? 1 : 0,
    filters.tags?.length || 0,
    filters.dueDateFrom || filters.dueDateTo ? 1 : 0,
    localSearch ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className={cn('space-y-3', className)}>
      {/* Main Filter Row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Aufgaben suchen..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 pr-9"
          />
          {localSearch && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
              onClick={() => setLocalSearch('')}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        {/* Quick Filters */}
        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <Select
            value={filters.status?.[0] || 'all'}
            onValueChange={(value) => 
              setFilters({ 
                status: value === 'all' ? undefined : [value as TaskStatus] 
              })
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    {option.icon}
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Priority Filter */}
          <Select
            value={filters.priority?.[0] || 'all'}
            onValueChange={(value) => 
              setFilters({ 
                priority: value === 'all' ? undefined : [value as TaskPriority] 
              })
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priorität" />
            </SelectTrigger>
            <SelectContent>
              {priorityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <span className={option.color}>{option.icon}</span>
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select
            value={filters.categoryId || 'all'}
            onValueChange={(value) => 
              setFilters({ categoryId: value === 'all' ? undefined : value })
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Kategorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <div className="flex items-center gap-2">
                  <Folder className="h-4 w-4" />
                  <span>Alle Kategorien</span>
                </div>
              </SelectItem>
              {fetchedCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* More Filters Button */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="relative">
                <Filter className="h-4 w-4" />
                {activeFilterCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Weitere Filter</h4>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        clearFilters();
                        setLocalSearch('');
                      }}
                    >
                      Zurücksetzen
                    </Button>
                  )}
                </div>

                <Separator />

                {/* Date Range */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Fälligkeitsdatum
                  </Label>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1">
                          {filters.dueDateFrom 
                            ? new Date(filters.dueDateFrom).toLocaleDateString('de-DE')
                            : 'Von'
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={filters.dueDateFrom || undefined}
                          onSelect={(date) => setFilters({ dueDateFrom: date })}
                        />
                      </PopoverContent>
                    </Popover>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1">
                          {filters.dueDateTo 
                            ? new Date(filters.dueDateTo).toLocaleDateString('de-DE')
                            : 'Bis'
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={filters.dueDateTo || undefined}
                          onSelect={(date) => setFilters({ dueDateTo: date })}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Tags */}
                {fetchedTags.length > 0 && (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <TagIcon className="h-4 w-4" />
                      Tags
                    </Label>
                    <div className="flex flex-wrap gap-1">
                      {fetchedTags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant={filters.tags?.includes(tag.id) ? 'default' : 'outline'}
                          className="cursor-pointer"
                          style={{
                            backgroundColor: filters.tags?.includes(tag.id) ? tag.color : 'transparent',
                            borderColor: tag.color,
                            color: filters.tags?.includes(tag.id) ? 'white' : tag.color,
                          }}
                          onClick={() => {
                            const currentTags = filters.tags || [];
                            const newTags = currentTags.includes(tag.id)
                              ? currentTags.filter((t) => t !== tag.id)
                              : [...currentTags, tag.id];
                            setFilters({ tags: newTags.length > 0 ? newTags : undefined });
                          }}
                        >
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Show Completed Toggle */}
                <div className="flex items-center justify-between">
                  <Label htmlFor="show-completed" className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Erledigte anzeigen
                  </Label>
                  <Switch
                    id="show-completed"
                    checked={filters.showCompleted ?? true}
                    onCheckedChange={(checked) => setFilters({ showCompleted: checked })}
                  />
                </div>

                {/* Show Archived Toggle */}
                <div className="flex items-center justify-between">
                  <Label htmlFor="show-archived" className="flex items-center gap-2">
                    <Folder className="h-4 w-4" />
                    Archivierte anzeigen
                  </Label>
                  <Switch
                    id="show-archived"
                    checked={filters.showArchived ?? false}
                    onCheckedChange={(checked) => setFilters({ showArchived: checked })}
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Sort */}
          <Select
            value={`${sortBy}-${sortOrder}`}
            onValueChange={(value) => {
              const [field, order] = value.split('-') as [
                'dueDate' | 'priority' | 'createdAt' | 'order',
                'asc' | 'desc'
              ];
              setSort(field, order);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Sortierung" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="order-asc">Reihenfolge</SelectItem>
              <SelectItem value="dueDate-asc">Fällig (früheste)</SelectItem>
              <SelectItem value="dueDate-desc">Fällig (späteste)</SelectItem>
              <SelectItem value="priority-desc">Priorität (höchste)</SelectItem>
              <SelectItem value="priority-asc">Priorität (niedrigste)</SelectItem>
              <SelectItem value="createdAt-desc">Zuerst erstellt</SelectItem>
              <SelectItem value="createdAt-asc">Zuletzt erstellt</SelectItem>
            </SelectContent>
          </Select>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clearFilters();
                setLocalSearch('');
              }}
            >
              <X className="h-4 w-4 mr-1" />
              Zurücksetzen
            </Button>
          )}
        </div>
      </div>

      {/* Active Filter Tags */}
      <AnimatePresence>
        {hasActiveFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-1"
          >
            {localSearch && (
              <Badge variant="secondary" className="gap-1">
                Suche: {localSearch}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setLocalSearch('')}
                />
              </Badge>
            )}
            {filters.status?.map((s) => (
              <Badge key={s} variant="secondary" className="gap-1">
                {statusOptions.find((o) => o.value === s)?.label}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setFilters({ status: undefined })}
                />
              </Badge>
            ))}
            {filters.priority?.map((p) => (
              <Badge key={p} variant="secondary" className="gap-1">
                {priorityOptions.find((o) => o.value === p)?.label}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setFilters({ priority: undefined })}
                />
              </Badge>
            ))}
            {filters.categoryId && (
              <Badge variant="secondary" className="gap-1">
                {fetchedCategories.find((c) => c.id === filters.categoryId)?.name}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setFilters({ categoryId: undefined })}
                />
              </Badge>
            )}
            {filters.tags?.map((tagId) => {
              const tag = fetchedTags.find((t) => t.id === tagId);
              return tag ? (
                <Badge key={tagId} variant="secondary" className="gap-1">
                  {tag.name}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => {
                      const newTags = filters.tags?.filter((t) => t !== tagId);
                      setFilters({ tags: newTags?.length ? newTags : undefined });
                    }}
                  />
                </Badge>
              ) : null;
            })}
            {(filters.dueDateFrom || filters.dueDateTo) && (
              <Badge variant="secondary" className="gap-1">
                <Calendar className="h-3 w-3" />
                {filters.dueDateFrom && filters.dueDateTo
                  ? `${new Date(filters.dueDateFrom).toLocaleDateString('de-DE')} - ${new Date(filters.dueDateTo).toLocaleDateString('de-DE')}`
                  : filters.dueDateFrom
                    ? `Ab ${new Date(filters.dueDateFrom).toLocaleDateString('de-DE')}`
                    : `Bis ${new Date(filters.dueDateTo!).toLocaleDateString('de-DE')}`
                }
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setFilters({ dueDateFrom: undefined, dueDateTo: undefined })}
                />
              </Badge>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
