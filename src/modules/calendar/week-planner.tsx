'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent, useDroppable } from '@dnd-kit/core'
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isToday,
  addMinutes,
  setHours,
  setMinutes,
} from 'date-fns'
import { de } from 'date-fns/locale'
import { 
  Plus,
  ChevronDown,
  MoreHorizontal,
} from 'lucide-react'
import { useScheduleStore, createScheduleEntry, type ScheduleEntry } from '@/stores/schedule-store'
import { TimeBlock, TimeBlockCompact, TimeBlockGhost } from './time-block'
import { ScheduleForm } from './schedule-form'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface WeekPlannerProps {
  className?: string
}

// Time slots from 6:00 to 22:00
const START_HOUR = 6
const END_HOUR = 22
const HOUR_HEIGHT = 60 // pixels per hour

const DAY_NAMES = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function WeekPlanner({ className }: WeekPlannerProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [draggingEntry, setDraggingEntry] = useState<ScheduleEntry | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<ScheduleEntry | null>(null)
  const [hoveredDay, setHoveredDay] = useState<Date | null>(null)
  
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
  
  // Get week days
  const weekDays = useMemo(() => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
    return eachDayOfInterval({ start: weekStart, end: weekEnd })
  }, [currentDate])
  
  // Get entries for each day
  const entriesByDay = useMemo(() => {
    const map = new Map<string, ScheduleEntry[]>()
    weekDays.forEach((day) => {
      map.set(day.toISOString(), getEntriesByDate(day))
    })
    return map
  }, [weekDays, entries, getEntriesByDate])
  
  // Current time line position
  const currentTimePosition = useMemo(() => {
    const hours = currentTime.getHours()
    const minutes = currentTime.getMinutes()
    
    if (hours < START_HOUR || hours >= END_HOUR) return null
    
    return ((hours - START_HOUR) * HOUR_HEIGHT) + (minutes / 60) * HOUR_HEIGHT
  }, [currentTime])
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])
  
  // Scroll to current time on mount
  useEffect(() => {
    if (scrollRef.current) {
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
    const { active, over } = event
    
    if (active.data.current?.entry && over?.data.current?.date) {
      const entry = active.data.current.entry as ScheduleEntry
      const targetDate = over.data.current.date as Date
      
      // Move entry to new date
      moveEntry(entry.id, targetDate, entry.startTime, entry.endTime)
    }
    
    setDraggingEntry(null)
  }
  
  const handleTimeSlotClick = (date: Date, hour: number, minute: number = 0) => {
    const startTime = getTimeStringFromMinutes(hour * 60 + minute)
    const endTime = getTimeStringFromMinutes(hour * 60 + minute + 60)
    
    setSelectedEntry(null)
    useScheduleStore.getState().openForm(undefined, {
      date,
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
  
  // Day Column Component
  const DayColumn = ({ date }: { date: Date }) => {
    const dayEntries = entriesByDay.get(date.toISOString()) || []
    const isCurrentDay = isToday(date)
    const dayName = DAY_NAMES[date.getDay() === 0 ? 6 : date.getDay() - 1]
    
    const { setNodeRef, isOver } = useDroppable({
      id: date.toISOString(),
      data: { date },
    })
    
    return (
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 min-w-[100px] border-r last:border-r-0 relative',
          isOver && 'bg-emerald-50 dark:bg-emerald-950/20'
        )}
        onMouseEnter={() => setHoveredDay(date)}
        onMouseLeave={() => setHoveredDay(null)}
      >
        {/* Day Header */}
        <div
          className={cn(
            'sticky top-0 z-10 p-2 text-center border-b bg-background',
            isCurrentDay && 'bg-emerald-50 dark:bg-emerald-950/30'
          )}
        >
          <div className="text-xs text-muted-foreground">{dayName}</div>
          <div
            className={cn(
              'text-lg font-semibold',
              isCurrentDay && 'text-emerald-600'
            )}
          >
            {format(date, 'd')}
          </div>
        </div>
        
        {/* Time Grid */}
        <div className="relative" style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}>
          {/* Hour Lines */}
          {hourSlots.map((hour) => (
            <div
              key={hour}
              className="absolute left-0 right-0 border-t border-border/30 cursor-pointer hover:bg-muted/20 transition-colors"
              style={{ top: (hour - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
              onClick={() => handleTimeSlotClick(date, hour)}
            >
              {/* Half hour line */}
              <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-border/20" />
            </div>
          ))}
          
          {/* Current Time Line */}
          {isCurrentDay && currentTimePosition !== null && (
            <motion.div
              className="absolute left-0 right-0 z-20"
              style={{ top: currentTimePosition }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="relative">
                <div className="absolute -left-0.5 -top-1 w-2 h-2 rounded-full bg-red-500" />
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
                  style={{ top, left: 2, right: 2 }}
                  onClick={() => handleEntryClick(entry)}
                  onEdit={() => handleEntryClick(entry)}
                  onDelete={() => handleDeleteEntry(entry.id)}
                />
              )
            })}
          </AnimatePresence>
          
          {/* Add Button on Hover */}
          <AnimatePresence>
            {hoveredDay && isSameDay(date, hoveredDay) && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute top-1 right-1 z-30 p-1 rounded-full bg-background shadow-md hover:bg-muted"
                onClick={() => handleTimeSlotClick(date, 9)}
              >
                <Plus className="h-3 w-3" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  }
  
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={cn('flex flex-col h-full', className)}>
        {/* Week Header */}
        <div className="flex items-center justify-between p-3 border-b">
          <div className="flex items-center gap-2">
            {weekDays.map((day) => {
              const dayEntries = entriesByDay.get(day.toISOString()) || []
              const isCurrentDay = isToday(day)
              
              return (
                <Badge
                  key={day.toISOString()}
                  variant={isCurrentDay ? 'default' : 'outline'}
                  className={cn(
                    'text-xs',
                    isCurrentDay && 'bg-emerald-600'
                  )}
                >
                  {format(day, 'EEE', { locale: de })}: {dayEntries.length}
                </Badge>
              )
            })}
          </div>
          
          <div className="text-sm text-muted-foreground">
            KW {format(currentDate, 'w', { locale: de })}
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Time Labels */}
          <div className="w-12 flex-shrink-0 border-r bg-background">
            <div className="h-12" /> {/* Header spacer */}
            <div className="relative" style={{ height: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}>
              {hourSlots.map((hour) => (
                <div
                  key={hour}
                  className="absolute left-0 right-0 flex items-start justify-end pr-2 -translate-y-1/2"
                  style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                >
                  <span className="text-[10px] text-muted-foreground">
                    {hour.toString().padStart(2, '0')}:00
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Day Columns */}
          <ScrollArea ref={scrollRef} className="flex-1">
            <div className="flex">
              {weekDays.map((date) => (
                <DayColumn key={date.toISOString()} date={date} />
              ))}
            </div>
          </ScrollArea>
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

export default WeekPlanner
