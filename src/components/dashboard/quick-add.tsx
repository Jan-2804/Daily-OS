'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTaskStore, useUIStore, useGamificationStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Plus,
  Sparkles,
  X,
  Calendar,
  Flag,
  Tag,
  Loader2,
  Keyboard,
  CheckCircle2
} from 'lucide-react'
import type { TaskPriority } from '@/types'

interface QuickAddProps {
  onTaskAdded?: () => void
}

export function QuickAdd({ onTaskAdded }: QuickAddProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [isAILoading, setIsAILoading] = useState(false)
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([])
  
  const { addTask, categories } = useTaskStore()
  const { addNotification } = useUIStore()
  const { addPoints } = useGamificationStore()
  
  // Keyboard shortcut: Cmd/Ctrl + N
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        setIsOpen(true)
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleAddTask = useCallback(() => {
    if (!title.trim()) return
    
    const newTask = {
      id: `task-${Date.now()}`,
      userId: '',
      title: title.trim(),
      description: description.trim() || null,
      completed: false,
      completedAt: null,
      dueDate: new Date(),
      dueTime: null,
      startDate: null,
      endDate: null,
      duration: null,
      allDay: false,
      priority,
      importance: 0,
      categoryId: null,
      category: null,
      folderId: null,
      folder: null,
      status: 'todo' as const,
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
      createdAt: new Date(),
      updatedAt: new Date(),
      subtasks: [],
      tags: [],
    }
    
    addTask(newTask)
    addPoints(5) // Award points for creating task
    
    // Reset form
    setTitle('')
    setDescription('')
    setPriority('medium')
    setAiSuggestions([])
    setIsOpen(false)
    
    addNotification({
      type: 'success',
      title: 'Aufgabe erstellt',
      message: `"${title}" wurde hinzugefugt`,
    })
    
    onTaskAdded?.()
  }, [title, description, priority, addTask, addPoints, addNotification, onTaskAdded])

  // AI Task Generation (mock for now - would call API)
  const handleAIAssist = async () => {
    if (!title.trim()) return
    
    setIsAILoading(true)
    
    // Simulate AI suggestions
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const suggestions = [
      `${title} - Recherche durchfuhren`,
      `${title} - Ersten Entwurf erstellen`,
      `${title} - Feedback einholen`,
      `${title} - Finalisieren`,
    ]
    
    setAiSuggestions(suggestions)
    setIsAILoading(false)
  }

  const handleSelectSuggestion = (suggestion: string) => {
    setTitle(suggestion)
    setAiSuggestions([])
  }

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case 'urgent': return 'bg-rose-500 text-white'
      case 'high': return 'bg-orange-500 text-white'
      case 'medium': return 'bg-amber-500 text-white'
      case 'low': return 'bg-slate-500 text-white'
    }
  }

  const getPriorityLabel = (p: TaskPriority) => {
    switch (p) {
      case 'urgent': return 'Dringend'
      case 'high': return 'Hoch'
      case 'medium': return 'Mittel'
      case 'low': return 'Niedrig'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <Button
            size="lg"
            className="w-14 h-14 rounded-full shadow-lg shadow-emerald-500/30 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </motion.div>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] p-0 gap-0 bg-white dark:bg-slate-900">
        <DialogHeader className="p-4 border-b border-slate-200 dark:border-slate-800">
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-500" />
            Neue Aufgabe
            <Badge variant="outline" className="ml-auto text-xs gap-1">
              <Keyboard className="w-3 h-3" />
              ⌘N
            </Badge>
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-4 space-y-4">
          {/* Title Input */}
          <div className="space-y-2">
            <Input
              placeholder="Was mochtest du erledigen?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg border-0 shadow-none focus-visible:ring-0 px-0 placeholder:text-slate-400"
              autoFocus
            />
          </div>
          
          {/* AI Suggestions */}
          <AnimatePresence>
            {aiSuggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  KI-Vorschlage
                </p>
                <div className="flex flex-wrap gap-2">
                  {aiSuggestions.map((suggestion, index) => (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleSelectSuggestion(suggestion)}
                      className="text-sm px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
                    >
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Description */}
          <Textarea
            placeholder="Beschreibung (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[80px] resize-none border-slate-200 dark:border-slate-700"
          />
          
          {/* Priority & Actions */}
          <div className="flex items-center gap-3">
            <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
              <SelectTrigger className="w-[140px]">
                <Flag className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="urgent">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-rose-500" />
                    Dringend
                  </div>
                </SelectItem>
                <SelectItem value="high">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    Hoch
                  </div>
                </SelectItem>
                <SelectItem value="medium">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    Mittel
                  </div>
                </SelectItem>
                <SelectItem value="low">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-slate-500" />
                    Niedrig
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleAIAssist}
              disabled={!title.trim() || isAILoading}
              className="gap-2"
            >
              {isAILoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              KI-Hilfe
            </Button>
          </div>
          
          {/* Due Date Badge */}
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Calendar className="w-4 h-4" />
            <span>Heute</span>
            <Badge variant="outline" className={cn("ml-auto", getPriorityColor(priority))}>
              {getPriorityLabel(priority)}
            </Badge>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            +5 XP beim Erstellen
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setIsOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={handleAddTask}
              disabled={!title.trim()}
              className="bg-emerald-500 hover:bg-emerald-600 text-white gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Hinzufugen
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Compact Quick Add for inline use
export function QuickAddInline({ onTaskAdded }: QuickAddProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [title, setTitle] = useState('')
  
  const { addTask } = useTaskStore()
  const { addNotification } = useUIStore()
  const { addPoints } = useGamificationStore()
  
  const handleAdd = () => {
    if (!title.trim()) return
    
    const newTask = {
      id: `task-${Date.now()}`,
      userId: '',
      title: title.trim(),
      description: null,
      completed: false,
      completedAt: null,
      dueDate: new Date(),
      dueTime: null,
      startDate: null,
      endDate: null,
      duration: null,
      allDay: false,
      priority: 'medium' as TaskPriority,
      importance: 0,
      categoryId: null,
      category: null,
      folderId: null,
      folder: null,
      status: 'todo' as const,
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
      createdAt: new Date(),
      updatedAt: new Date(),
      subtasks: [],
      tags: [],
    }
    
    addTask(newTask)
    addPoints(5)
    setTitle('')
    setIsExpanded(false)
    
    addNotification({
      type: 'success',
      title: 'Aufgabe erstellt',
      message: `"${title}" wurde hinzugefugt`,
    })
    
    onTaskAdded?.()
  }

  return (
    <Card className="border-dashed">
      <CardContent className="p-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-full text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <Plus className="w-5 h-5" />
          </Button>
          <Input
            placeholder="Schnell eine Aufgabe hinzufugen..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className="flex-1 border-0 shadow-none focus-visible:ring-0 text-sm"
          />
          {title.trim() && (
            <Button
              size="sm"
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Hinzufugen
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
