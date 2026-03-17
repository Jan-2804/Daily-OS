'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  LayoutGrid,
  List,
  Plus,
} from 'lucide-react'
import {
  format,
  startOfWeek,
  endOfWeek,
  isSameWeek,
  isSameDay,
  isToday,
} from 'date-fns'
import { de } from 'date-fns/locale'
import { useScheduleStore } from '@/stores/schedule-store'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface CalendarHeaderProps {
  onAddEntry?: () => void
  className?: string
}

export function CalendarHeader({ onAddEntry, className }: CalendarHeaderProps) {
  const {
    currentDate,
    viewMode,
    setCurrentDate,
    goToToday,
    goToPreviousWeek,
    goToNextWeek,
    goToPreviousDay,
    goToNextDay,
    setViewMode,
  } = useScheduleStore()
  
  // Format current period display
  const periodDisplay = useMemo(() => {
    if (viewMode === 'week') {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
      
      // Check if same month
      if (weekStart.getMonth() === weekEnd.getMonth()) {
        return format(weekStart, 'MMMM yyyy', { locale: de })
      } else {
        return `${format(weekStart, 'd. MMM', { locale: de })} - ${format(weekEnd, 'd. MMM yyyy', { locale: de })}`
      }
    } else {
      return format(currentDate, 'EEEE, d. MMMM yyyy', { locale: de })
    }
  }, [currentDate, viewMode])
  
  // Check if current view is today
  const isCurrentWeek = useMemo(() => {
    if (viewMode === 'week') {
      const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
      return isSameWeek(currentDate, new Date(), { weekStartsOn: 1 })
    } else {
      return isSameDay(currentDate, new Date())
    }
  }, [currentDate, viewMode])
  
  const handlePrevious = () => {
    if (viewMode === 'week') {
      goToPreviousWeek()
    } else {
      goToPreviousDay()
    }
  }
  
  const handleNext = () => {
    if (viewMode === 'week') {
      goToNextWeek()
    } else {
      goToNextDay()
    }
  }
  
  return (
    <div className={cn('flex items-center justify-between gap-4 p-4', className)}>
      {/* Left: Navigation */}
      <div className="flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevious}
                className="h-8 w-8"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {viewMode === 'week' ? 'Vorherige Woche' : 'Vorheriger Tag'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={handleNext}
                className="h-8 w-8"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {viewMode === 'week' ? 'Nächste Woche' : 'Nächster Tag'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <Button
          variant={isCurrentWeek ? 'default' : 'outline'}
          size="sm"
          onClick={goToToday}
          className={cn(
            'ml-2',
            isCurrentWeek && 'bg-emerald-600 hover:bg-emerald-700'
          )}
        >
          <CalendarDays className="h-4 w-4 mr-1" />
          Heute
        </Button>
      </div>
      
      {/* Center: Date Display */}
      <motion.div
        key={periodDisplay}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 text-center"
      >
        <h2 className="text-lg font-semibold capitalize">
          {periodDisplay}
        </h2>
      </motion.div>
      
      {/* Right: View Mode & Add */}
      <div className="flex items-center gap-2">
        <Tabs
          value={viewMode}
          onValueChange={(v) => setViewMode(v as 'day' | 'week')}
          className="w-auto"
        >
          <TabsList className="h-8">
            <TabsTrigger value="week" className="h-7 px-3">
              <LayoutGrid className="h-3.5 w-3.5 mr-1" />
              Woche
            </TabsTrigger>
            <TabsTrigger value="day" className="h-7 px-3">
              <List className="h-3.5 w-3.5 mr-1" />
              Tag
            </TabsTrigger>
          </TabsList>
        </Tabs>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                onClick={onAddEntry}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Neu
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Neuer Eintrag
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}

// Mini header for mobile
export function CalendarHeaderMobile({
  onAddEntry,
  className,
}: CalendarHeaderProps) {
  const {
    currentDate,
    viewMode,
    goToToday,
    goToPreviousWeek,
    goToNextWeek,
    goToPreviousDay,
    goToNextDay,
    setViewMode,
  } = useScheduleStore()
  
  const dateDisplay = useMemo(() => {
    if (viewMode === 'week') {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
      return format(weekStart, "'KW' w", { locale: de })
    } else {
      return format(currentDate, 'EEE d. MMM', { locale: de })
    }
  }, [currentDate, viewMode])
  
  const handlePrevious = () => {
    if (viewMode === 'week') {
      goToPreviousWeek()
    } else {
      goToPreviousDay()
    }
  }
  
  const handleNext = () => {
    if (viewMode === 'week') {
      goToNextWeek()
    } else {
      goToNextDay()
    }
  }
  
  return (
    <div className={cn('flex items-center justify-between p-3', className)}>
      <Button
        variant="ghost"
        size="icon"
        onClick={handlePrevious}
        className="h-8 w-8"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={goToToday}
          className="text-sm"
        >
          {dateDisplay}
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setViewMode(viewMode === 'week' ? 'day' : 'week')}
          className="text-xs"
        >
          {viewMode === 'week' ? 'Tag' : 'Woche'}
        </Button>
      </div>
      
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNext}
          className="h-8 w-8"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onAddEntry}
          className="h-8 w-8"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}

export default CalendarHeader
