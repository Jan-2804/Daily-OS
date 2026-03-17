'use client'

import { useSyncExternalStore, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useScheduleStore } from '@/stores/schedule-store'
import { CalendarHeader, CalendarHeaderMobile } from '@/modules/calendar/calendar-header'
import { DayPlanner } from '@/modules/calendar/day-planner'
import { WeekPlanner } from '@/modules/calendar/week-planner'
import { Sidebar } from '@/components/dashboard/sidebar'
import { useMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

// Empty subscription for client-only rendering
const emptySubscribe = () => () => {}
const getSnapshot = () => true
const getServerSnapshot = () => false

export default function Home() {
  const isMobile = useMobile()
  const { viewMode, openForm } = useScheduleStore()
  const mounted = useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot)
  
  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Wird geladen...</div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className={cn(
        'transition-all duration-300',
        'ml-0 md:ml-64'
      )}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col h-screen"
        >
          {/* Header */}
          {isMobile ? (
            <CalendarHeaderMobile onAddEntry={() => openForm()} />
          ) : (
            <CalendarHeader onAddEntry={() => openForm()} />
          )}
          
          {/* Calendar View */}
          <div className="flex-1 overflow-hidden">
            {viewMode === 'week' && !isMobile ? (
              <WeekPlanner />
            ) : (
              <DayPlanner showHeader={false} />
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
