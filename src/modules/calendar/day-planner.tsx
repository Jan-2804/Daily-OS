'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent } from '@dnd-kit/core'
import { format, isSameDay, setHours, setMinutes, addMinutes, differenceInMinutes } from 'date-fns'
import { de } from 'date-fns/locale'
import { 
  Sun, 
  Moon, 
  Coffee, 
  Utensils, 
  Brain,
  Zap,
  Target,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import { useScheduleStore, createScheduleEntry, type ScheduleEntry } from '@/stores/schedule-store'
import { useTaskStore } from '@/stores/task-store'
import { useHabitStore } from '@/stores/habit-store'
import { useFocusStore } from '@/stores/focus-store'
import { TimeBlock, TimeBlockGhost } from './time-block'
import { ScheduleForm } from './schedule-form'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface DayPlannerProps {
  date?: Date
  showHeader?: boolean
  className?: string
}

// Time slots from 6:00 to 22:00
const START_HOUR = 6
const END_HOUR = 22
const HOUR_HEIGHT = 60 // pixels per hour

// Special time markers
const TIME_MARKERS = [
  { hour: 6, icon: Sun, label: 'Morgens', color: 'text-amber-500' },
  { hour: 12, icon: Utensils, label: 'Mittag', color: 'text-orange-500' },
  { hour: 14, icon: Coffee, label: 'Nachmittags', color: 'text-amber-600' },
  { hour: 18, icon: Moon, label: 'Abends', color: 'text-indigo-500' },
]

export function DayPlanner({ date: propDate, showHeader = true, className }: DayPlannerProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [draggingEntry, setDraggingEntry] = useState<ScheduleEntry | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<ScheduleEntry | null>(null)
  
  const {
    currentDate,
    entries,
    getEntriesByDate,
    getMinutesFromTimeString,
    getTimeStringFromMinutes,
    openForm,
    deleteEntry,
    moveEntry,
  } = useScheduleStore()
  
  const { getTodayTasks } = useTaskStore()
  const { habits, getLogsForDate } = useHabitStore()
  const { sessions } = useFocusStore()
  
  const displayDate = propDate || currentDate
  
  // Get entries for this day
  const dayEntries = useMemo(() => {
    return getEntriesByDate(displayDate)
  }, [displayDate, entries, getEntriesByDate])
  
  // Get tasks for today
  const todayTasks = useMemo(() => {
    if (!isSameDay(displayDate, new Date())) return []
    return getTodayTasks().filter(t => !t.completed && t.dueTime)
  }, [displayDate, getTodayTasks])
  
  // Get habits for today
  const todayHabits = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dayOfWeek = displayDate.getDay()
    
    return habits.filter(h => 
      h.status === 'active' && 
      (!h.daysOfWeek || h.daysOfWeek.includes(dayOfWeek))
    )
  }, [displayDate, habits])
  
  // Get focus sessions for today
  const todayFocusSessions = useMemo(() => {
    if (!isSameDay(displayDate, new Date())) return []
    return sessions.filter(s => isSameDay(new Date(s.startTime), displayDate))
  }, [displayDate, sessions])
  
  // Current time line position
  const currentTimePosition = useMemo(() => {
    if (!isSameDay(displayDate, new Date())) return null
    
    const hours = currentTime.getHours()
    const minutes = currentTime.getMinutes()
    
    if (hours < START_HOUR || hours >= END_HOUR) return null
    
    return ((hours - START_HOUR) * HOUR_HEIGHT) + (minutes / 60) * HOUR_HEIGHT
  }, [displayDate, currentTime])
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])
  
  // Scroll to current time on mount
  useEffect(() => {
    if (scrollRef.current && isSameDay(displayDate, new Date())) {
      const hours = currentTime.getHours()
      if (hours >= START_HOUR && hours < END_HOUR) {
        const scrollPosition = ((hours - START_HOUR - 1) * HOUR_HEIGHT)
        scrollRef.current.scrollTop = Math.max(0, scrollPosition)
      }
    }
  }, [])
  
  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )
  
  const handleDragStart = (event: DragStartEvent) => {
    const entry = event.active.data.current?.entry as ScheduleEntry
    if (entry) {
      setDraggingEntry(entry)
    }
  }
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta, over } = event
    
    if (active.data.current?.entry) {
      const entry = active.data.current.entry as ScheduleEntry
      
      // Calculate new position based on delta
      const deltaMinutes = Math.round((delta.y / HOUR_HEIGHT) * 60)
      const startMinutes = getMinutesFromTimeString(entry.startTime)
      const endMinutes = getMinutesFromTimeString(entry.endTime)
      
      const newStartMinutes = Math.max(START_HOUR * 60, Math.min((END_HOUR - 1) * 60, startMinutes + deltaMinutes))
      const newEndMinutes = Math.max(START_HOUR * 60 + 15, Math.min(END_HOUR * 60, endMinutes + deltaMinutes))
      
      const newStartTime = getTimeStringFromMinutes(newStartMinutes)
      const newEndTime = getTimeStringFromMinutes(newEndMinutes)
      
      moveEntry(entry.id, displayDate, newStartTime, newEndTime)
    }
    
    setDraggingEntry(null)
  }
  
  const handleTimeSlotClick = (hour: number, minute: number = 0) => {
    const startTime = getTimeStringFromMinutes(hour * 60 + minute)
    const endTime = getTimeStringFromMinutes(hour * 60 + minute + 60)
    
    setSelectedEntry(null)
    useScheduleStore.getState().openForm(undefined, {
      date: displayDate,
      startTime,
      endTime,
    })
    setIsFormOpen(true)
  }
  
  const handleEntryClick = (entry: ScheduleEntry) => {
    setSelectedEntry(entry)
    useScheduleStore.getState().selectEntry(entry)
    setIsFormOpen(true)
  }
  
  const handleDeleteEntry = (id: string) => {
    deleteEntry(id)
  }
  
  // Generate hour slots
  const hourSlots = useMemo(() => {
    const slots = []
    for (let hour = START_HOUR; hour < END_HOUR; hour++) {
      slots.push(hour)
    }
    return slots
  }, [])
  
  // Calculate entry position
  const getEntryPosition = (entry: ScheduleEntry) => {
    const startMinutes = getMinutesFromTimeString(entry.startTime)
    const endMinutes = getMinutesFromTimeString(entry.endTime)
    
    const top = ((startMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT
    const height = Math.max(((endMinutes - startMinutes) / 60) * HOUR_HEIGHT, 30)
    
    return { top, height }
  }
  
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={cn('flex flex-col h-full', className)}>
        {/* Header */}
        {showHeader && (
          <div className="flex items-center justify-between p-4 border-b">
            <div>
              <h2 className="text-lg font-semibold">
                {format(displayDate, 'EEEE', { locale: de })}
              </h2>
              <p className="text-sm text-muted-foreground">
                {format(displayDate, 'd. MMMM yyyy', { locale: de })}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <Target className="h-3 w-3" />
                {dayEntries.length} Einträge
              </Badge>
              
              <Badge variant="outline" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                {dayEntries.filter(e => e.isCompleted).length} erledigt
              </Badge>
            </div>
          </div>
        )}
        
        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Time Grid */}
          <ScrollArea ref={scrollRef} className="flex-1">
            <div className="relative" style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}>
              {/* Hour Lines */}
              {hourSlots.map((hour) => {
                const marker = TIME_MARKERS.find(m => m.hour === hour)
                const MarkerIcon = marker?.icon
                
                return (
                  <div
                    key={hour}
                    className="absolute left-0 right-0 border-t border-border/50 cursor-pointer hover:bg-muted/30 transition-colors"
                    style={{ top: (hour - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                    onClick={() => handleTimeSlotClick(hour)}
                  >
                    {/* Time Label */}
                    <div className="absolute -left-1 top-0 -translate-y-1/2 flex items-center gap-1">
                      <span className="text-xs text-muted-foreground w-12 text-right pr-2">
                        {hour.toString().padStart(2, '0')}:00
                      </span>
                      
                      {MarkerIcon && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <MarkerIcon className={cn('h-3.5 w-3.5', marker.color)} />
                            </TooltipTrigger>
                            <TooltipContent>{marker.label}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                    
                    {/* Half hour line */}
                    <div className="absolute left-12 right-0 top-1/2 border-t border-dashed border-border/30" />
                  </div>
                )
              })}
              
              {/* Current Time Line */}
              {currentTimePosition !== null && (
                <motion.div
                  className="absolute left-12 right-0 z-20"
                  style={{ top: currentTimePosition }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="relative">
                    <div className="absolute -left-2 -top-1.5 w-3 h-3 rounded-full bg-red-500" />
                    <div className="h-0.5 bg-red-500" />
                  </div>
                </motion.div>
              )}
              
              {/* Entries */}
              <AnimatePresence>
                {dayEntries.map((entry) => {
                  const { top, height } = getEntryPosition(entry)
                  
                  if (top < 0 || top > (END_HOUR - START_HOUR) * HOUR_HEIGHT) return null
                  
                  return (
                    <TimeBlock
                      key={entry.id}
                      entry={entry}
                      style={{
                        top,
                        left: 60,
                        right: 8,
                      }}
                      onClick={() => handleEntryClick(entry)}
                      onEdit={() => handleEntryClick(entry)}
                      onDelete={() => handleDeleteEntry(entry.id)}
                      showDetails
                    />
                  )
                })}
              </AnimatePresence>
            </div>
          </ScrollArea>
          
          {/* Sidebar - Habits & Focus */}
          <div className="w-64 border-l p-4 space-y-4 hidden lg:block">
            {/* Habits */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                Gewohnheiten
              </h3>
              <div className="space-y-1">
                {todayHabits.slice(0, 4).map((habit) => {
                  const logs = getLogsForDate(displayDate)
                  const isCompleted = logs.some(l => l.habitId === habit.id && l.completed)
                  
                  return (
                    <Button
                      key={habit.id}
                      variant="ghost"
                      size="sm"
                      className={cn(
                        'w-full justify-start text-xs',
                        isCompleted && 'bg-emerald-50 dark:bg-emerald-950/30'
                      )}
                    >
                      <span
                        className="w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: habit.color }}
                      />
                      <span className={cn(isCompleted && 'line-through')}>
                        {habit.name}
                      </span>
                    </Button>
                  )
                })}
              </div>
            </div>
            
            <Separator />
            
            {/* Focus Sessions */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Brain className="h-4 w-4 text-cyan-500" />
                Fokus-Sessions
              </h3>
              <div className="space-y-1">
                {todayFocusSessions.length > 0 ? (
                  todayFocusSessions.slice(0, 3).map((session) => (
                    <div
                      key={session.id}
                      className="text-xs p-2 rounded bg-muted/50"
                    >
                      <div className="flex items-center justify-between">
                        <span>{session.taskTitle || 'Fokus'}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {session.actualDuration}m
                        </Badge>
                      </div>
                      <span className="text-muted-foreground">
                        {format(new Date(session.startTime), 'HH:mm')}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Keine Fokus-Sessions heute
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Drag Overlay */}
        <DragOverlay>
          {draggingEntry && (
            <TimeBlockGhost entry={draggingEntry} />
          )}
        </DragOverlay>
        
        {/* Schedule Form */}
        <ScheduleForm
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
        />
      </div>
    </DndContext>
  )
}

export default DayPlanner
