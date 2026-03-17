'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Filter, 
  Star, 
  Clock,
  BookOpen,
  Grid,
  List,
  FileText
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StudyNoteCard, StudyNoteExpanded } from './study-note-card'
import { 
  useStudyNotesStore, 
  useSubjectStore,
  type StudyNoteType 
} from '@/stores/school-store'
import { cn } from '@/lib/utils'

interface StudyNotesListProps {
  onSelectNote?: (note: import('@/stores/school-store').StudyNote) => void
  onCreateNew?: () => void
}

const TYPE_OPTIONS: { value: StudyNoteType | 'all'; label: string }[] = [
  { value: 'all', label: 'Alle Typen' },
  { value: 'summary', label: 'Zusammenfassungen' },
  { value: 'formulas', label: 'Formeln' },
  { value: 'definitions', label: 'Definitionen' },
  { value: 'flashcards', label: 'Karteikarten' },
  { value: 'mindmap', label: 'Mindmaps' },
  { value: 'notes', label: 'Notizen' },
]

export function StudyNotesList({ onSelectNote, onCreateNew }: StudyNotesListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedNote, setSelectedNote] = useState<import('@/stores/school-store').StudyNote | null>(null)
  
  const {
    notes,
    filterSubject,
    filterType,
    searchQuery,
    setFilterSubject,
    setFilterType,
    setSearchQuery,
    deleteNote,
    toggleFavorite,
    getFilteredNotes,
    getFavoriteNotes,
  } = useStudyNotesStore()
  
  const { subjects } = useSubjectStore()
  
  const filteredNotes = getFilteredNotes()
  const favoriteNotes = getFavoriteNotes()

  const handleNoteClick = (note: import('@/stores/school-store').StudyNote) => {
    setSelectedNote(note)
    onSelectNote?.(note)
  }

  return (
    <div className="flex gap-4 h-full">
      {/* Sidebar Filters */}
      <div className="w-64 flex-shrink-0 space-y-4">
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Suchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>

            {/* Subject Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Fach
              </label>
              <Select
                value={filterSubject || 'all'}
                onValueChange={(v) => setFilterSubject(v === 'all' ? null : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Alle Fächer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Fächer</SelectItem>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Type Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Typ
              </label>
              <Select
                value={filterType || 'all'}
                onValueChange={(v) => setFilterType(v === 'all' ? null : v as StudyNoteType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Alle Typen" />
                </SelectTrigger>
                <SelectContent>
                  {TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Gesamt
                </span>
                <span className="text-sm font-semibold">{notes.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-500" />
                  Favoriten
                </span>
                <span className="text-sm font-semibold">{favoriteNotes.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Favorites Quick Access */}
        {favoriteNotes.length > 0 && (
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" />
                Favoriten
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="space-y-2">
                {favoriteNotes.slice(0, 5).map((note) => (
                  <button
                    key={note.id}
                    onClick={() => handleNoteClick(note)}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="text-sm font-medium truncate">{note.title}</div>
                    <div className="text-xs text-slate-500">{note.subject}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Lernzettel
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {filteredNotes.length} von {notes.length} Lernzetteln
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'grid' | 'list')}>
              <TabsList className="h-8">
                <TabsTrigger value="grid" className="h-7 w-7 p-0">
                  <Grid className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="list" className="h-7 w-7 p-0">
                  <List className="w-4 h-4" />
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Create Button */}
            <Button onClick={onCreateNew}>
              <FileText className="w-4 h-4 mr-2" />
              Neuer Lernzettel
            </Button>
          </div>
        </div>

        {/* Notes Grid/List */}
        <div className="flex-1 overflow-hidden">
          {selectedNote ? (
            <div className="h-full">
              <Button
                variant="ghost"
                className="mb-2"
                onClick={() => setSelectedNote(null)}
              >
                ← Zurück zur Liste
              </Button>
              <StudyNoteExpanded note={selectedNote} />
            </div>
          ) : (
            <ScrollArea className="h-full">
              {filteredNotes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <BookOpen className="w-16 h-16 text-slate-300 dark:text-slate-600 mb-4" />
                  <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Keine Lernzettel gefunden
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                    {notes.length === 0
                      ? 'Erstelle deinen ersten Lernzettel mit KI-Unterstützung!'
                      : 'Versuche andere Filterkriterien oder erstelle einen neuen Lernzettel.'}
                  </p>
                  {notes.length === 0 && (
                    <Button className="mt-4" onClick={onCreateNew}>
                      Ersten Lernzettel erstellen
                    </Button>
                  )}
                </div>
              ) : (
                <div
                  className={cn(
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                      : 'space-y-3'
                  )}
                >
                  <AnimatePresence mode="popLayout">
                    {filteredNotes.map((note) => (
                      <StudyNoteCard
                        key={note.id}
                        note={note}
                        onView={handleNoteClick}
                        onDelete={deleteNote}
                        onToggleFavorite={toggleFavorite}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </ScrollArea>
          )}
        </div>
      </div>
    </div>
  )
}
