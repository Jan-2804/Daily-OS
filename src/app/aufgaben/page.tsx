'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTaskStore, useGamificationStore, useUIStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Edit,
  Star,
  Pin,
  Sparkles,
  Calendar,
  Clock,
  Filter,
  SortAsc,
  MoreVertical,
  ChevronRight,
} from 'lucide-react'
import type { Task, TaskPriority } from '@/types'

export default function AufgabenPage() {
  const { tasks, addTask, updateTask, deleteTask, completeTask, uncompleteTask, categories } = useTaskStore()
  const { addPoints } = useGamificationStore()
  const { addNotification } = useUIStore()
  
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming' | 'completed'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    dueDate: '',
    dueTime: '',
    categoryId: '',
  })

  const handleAddTask = () => {
    if (!newTask.title.trim()) return
    
    const task: Task = {
      id: `task-${Date.now()}`,
      userId: 'default-user',
      title: newTask.title,
      description: newTask.description || null,
      completed: false,
      completedAt: null,
      dueDate: newTask.dueDate ? new Date(newTask.dueDate) : null,
      dueTime: newTask.dueTime || null,
      startDate: null,
      endDate: null,
      duration: null,
      allDay: false,
      priority: newTask.priority,
      importance: 2,
      categoryId: newTask.categoryId || null,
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
      pointsAwarded: 10,
      pointsClaimed: false,
      aiGenerated: false,
      aiSuggestion: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      subtasks: [],
      tags: [],
    }
    
    addTask(task)
    addPoints(5)
    addNotification({
      type: 'success',
      title: 'Aufgabe erstellt!',
      message: `+5 XP für "${newTask.title}"`,
    })
    
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      dueTime: '',
      categoryId: '',
    })
    setShowForm(false)
  }

  const handleToggleTask = (task: Task) => {
    if (task.completed) {
      uncompleteTask(task.id)
    } else {
      completeTask(task.id)
      addPoints(10)
      addNotification({
        type: 'success',
        title: 'Aufgabe erledigt!',
        message: `+10 XP für "${task.title}"`,
      })
    }
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent': return 'bg-rose-500'
      case 'high': return 'bg-orange-500'
      case 'medium': return 'bg-amber-500'
      case 'low': return 'bg-slate-400'
    }
  }

  const getPriorityBorder = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent': return 'border-l-rose-500'
      case 'high': return 'border-l-orange-500'
      case 'medium': return 'border-l-amber-500'
      case 'low': return 'border-l-slate-400'
    }
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed
    if (filter === 'today') {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      return task.dueDate && new Date(task.dueDate) >= today && new Date(task.dueDate) < tomorrow
    }
    if (filter === 'upcoming') {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return task.dueDate && new Date(task.dueDate) >= today && !task.completed
    }
    if (searchQuery) {
      return task.title.toLowerCase().includes(searchQuery.toLowerCase())
    }
    return true
  })

  const pendingCount = tasks.filter(t => !t.completed).length
  const completedCount = tasks.filter(t => t.completed).length

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:pl-[280px]">
      <main className="p-4 md:p-6 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
            📋 Aufgaben
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Verwalte deine Aufgaben und behalte den Überblick
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-amber-500">{pendingCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Offen</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-emerald-500">{completedCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Erledigt</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-violet-500">{tasks.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Gesamt</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Actions */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex gap-2">
            {['all', 'today', 'upcoming', 'completed'].map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f as typeof filter)}
                className={cn(
                  filter === f && 'bg-emerald-500 hover:bg-emerald-600 text-white'
                )}
              >
                {f === 'all' && 'Alle'}
                {f === 'today' && 'Heute'}
                {f === 'upcoming' && 'Anstehend'}
                {f === 'completed' && 'Erledigt'}
              </Button>
            ))}
          </div>
          
          <Input
            placeholder="Suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-[200px]"
          />
          
          <Button
            onClick={() => setShowForm(!showForm)}
            className="ml-auto gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="w-4 h-4" />
            Neue Aufgabe
          </Button>
        </div>

        {/* Add Task Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6"
          >
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-emerald-500" />
                  Neue Aufgabe
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Aufgabentitel"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                />
                <Textarea
                  placeholder="Beschreibung (optional)"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Select
                    value={newTask.priority}
                    onValueChange={(v) => setNewTask({ ...newTask, priority: v as TaskPriority })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Priorität" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Niedrig</SelectItem>
                      <SelectItem value="medium">Mittel</SelectItem>
                      <SelectItem value="high">Hoch</SelectItem>
                      <SelectItem value="urgent">Dringend</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  />
                  <Input
                    type="time"
                    value={newTask.dueTime}
                    onChange={(e) => setNewTask({ ...newTask, dueTime: e.target.value })}
                  />
                  <Select
                    value={newTask.categoryId}
                    onValueChange={(v) => setNewTask({ ...newTask, categoryId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Kategorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Keine</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAddTask} className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white">
                    <CheckCircle2 className="w-4 h-4" />
                    Erstellen
                  </Button>
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Abbrechen
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Task List */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-0">
            <ScrollArea className="max-h-[600px]">
              {filteredTasks.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    Keine Aufgaben gefunden
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredTasks.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        "p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-l-4",
                        getPriorityBorder(task.priority),
                        task.completed && "opacity-60"
                      )}
                      onClick={() => handleToggleTask(task)}
                    >
                      <button className="flex-shrink-0">
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        ) : (
                          <Circle className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                        )}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-medium text-slate-900 dark:text-white",
                          task.completed && "line-through text-slate-500"
                        )}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          {task.dueDate && (
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(task.dueDate).toLocaleDateString('de-DE')}
                            </span>
                          )}
                          {task.dueTime && (
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.dueTime}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", getPriorityColor(task.priority))} />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteTask(task.id)
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
