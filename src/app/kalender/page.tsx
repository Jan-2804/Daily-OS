'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  Plus,
  DragHandleDots,
} from 'lucide-react'
import {
  format,
  startOfWeek,
  endOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isToday,
  isSameDay,
  setHours,
  setMinutes,
} from 'date-fns'
import { de } from 'date-fns/locale'

const hours = Array.from({ length: 17 }, (_, i) => i + 6) // 6:00 - 22:00

const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']

interface ScheduleEntry {
  id: string
  title: string
  date: Date
  startTime: string
  endTime: string
  color: string
  type: 'task' | 'habit' | 'focus' | 'custom'
}

export default function KalenderPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<'week' | 'day'>('week')
  
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
  
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  }, [weekStart])
  
  // Demo-Einträge
  const [entries] = useState<ScheduleEntry[]>([
    {
      id: '1',
      title: 'Mathe Lernen',
      date: weekDays[0],
      startTime: '09:00',
      endTime: '11:00',
      color: 'bg-violet-500',
      type: 'focus',
    },
    {
      id: '2',
      title: 'Englisch Hausaufgaben',
      date: weekDays[1],
      startTime: '14:00',
      endTime: '15:30',
      color: 'bg-amber-500',
      type: 'task',
    },
    {
      id: '3',
      title: 'Sport',
      date: weekDays[2],
      startTime: '17:00',
      endTime: '18:00',
      color: 'bg-emerald-500',
      type: 'habit',
    },
    {
      id: '4',
      title: 'Projektarbeit',
      date: weekDays[3],
      startTime: '10:00',
      endTime: '13:00',
      color: 'bg-cyan-500',
      type: 'focus',
    },
    {
      id: '5',
      title: 'Deutsch Essay',
      date: weekDays[4],
      startTime: '15:00',
      endTime: '17:00',
      color: 'bg-rose-500',
      type: 'task',
    },
  ])

  const getEntriesForDay = (day: Date) => {
    return entries.filter(entry => isSameDay(entry.date, day))
  }

  const getTimePosition = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return (hours - 6) * 60 + minutes
  }

  const getEntryHeight = (startTime: string, endTime: string) => {
    const start = getTimePosition(startTime)
    const end = getTimePosition(endTime)
    return end - start
  }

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
            📅 Kalender
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Plane deine Woche und behalte den Überblick
          </p>
        </motion.div>

        {/* Navigation */}
        <Card className="border-0 shadow-lg mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate(subWeeks(currentDate, 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentDate(new Date())}
                >
                  Heute
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate(addWeeks(currentDate, 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="text-center">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {format(weekStart, 'd. MMMM', { locale: de })} - {format(weekEnd, 'd. MMMM yyyy', { locale: de })}
                </p>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant={view === 'week' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setView('week')}
                  className={view === 'week' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''}
                >
                  Woche
                </Button>
                <Button
                  variant={view === 'day' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setView('day')}
                  className={view === 'day' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''}
                >
                  Tag
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Week View */}
        {view === 'week' && (
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <div className="min-w-[900px]">
                  {/* Header Row */}
                  <div className="grid grid-cols-8 border-b border-slate-200 dark:border-slate-800">
                    <div className="p-3 text-center border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                      <Clock className="w-4 h-4 mx-auto text-slate-400" />
                    </div>
                    {weekDays.map((day, index) => (
                      <div
                        key={index}
                        className={cn(
                          "p-3 text-center border-r border-slate-200 dark:border-slate-800",
                          isToday(day) && "bg-emerald-50 dark:bg-emerald-900/20"
                        )}
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {days[index].slice(0, 2)}
                        </p>
                        <p className={cn(
                          "text-lg font-semibold",
                          isToday(day) ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-white"
                        )}>
                          {format(day, 'd')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Time Grid */}
                  <ScrollArea className="h-[600px]">
                    <div className="relative">
                      {hours.map((hour) => (
                        <div
                          key={hour}
                          className="grid grid-cols-8 border-b border-slate-100 dark:border-slate-800"
                          style={{ height: '60px' }}
                        >
                          <div className="p-2 text-xs text-slate-400 border-r border-slate-200 dark:border-slate-800 text-right">
                            {hour.toString().padStart(2, '0')}:00
                          </div>
                          {weekDays.map((day, dayIndex) => (
                            <div
                              key={dayIndex}
                              className={cn(
                                "border-r border-slate-200 dark:border-slate-800 relative hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer",
                                isToday(day) && "bg-emerald-50/30 dark:bg-emerald-900/10"
                              )}
                              onClick={() => {
                                // Open create modal for this time slot
                                console.log('Create entry for', format(day, 'yyyy-MM-dd'), hour)
                              }}
                            >
                              {/* Render entries for this hour */}
                              {getEntriesForDay(day)
                                .filter(entry => {
                                  const [startHour] = entry.startTime.split(':').map(Number)
                                  return startHour === hour
                                })
                                .map(entry => (
                                  <motion.div
                                    key={entry.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className={cn(
                                      "absolute left-1 right-1 rounded-md p-1 text-white text-xs overflow-hidden cursor-pointer",
                                      entry.color
                                    )}
                                    style={{
                                      top: '2px',
                                      height: `${getEntryHeight(entry.startTime, entry.endTime) - 4}px`,
                                    }}
                                  >
                                    <p className="font-medium truncate">{entry.title}</p>
                                    <p className="opacity-75">{entry.startTime} - {entry.endTime}</p>
                                  </motion.div>
                                ))}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Day View */}
        {view === 'day' && (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  {format(currentDate, 'EEEE, d. MMMM yyyy', { locale: de })}
                </p>
              </div>
              
              <div className="space-y-2">
                {hours.map((hour) => {
                  const hourEntries = getEntriesForDay(currentDate).filter(e => {
                    const [h] = e.startTime.split(':').map(Number)
                    return h === hour
                  })
                  
                  return (
                    <div
                      key={hour}
                      className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <div className="w-16 text-sm text-slate-400">
                        {hour.toString().padStart(2, '0')}:00
                      </div>
                      <div className="flex-1">
                        {hourEntries.length > 0 ? (
                          hourEntries.map(entry => (
                            <div
                              key={entry.id}
                              className={cn(
                                "rounded-lg p-3 text-white mb-2",
                                entry.color
                              )}
                            >
                              <p className="font-semibold">{entry.title}</p>
                              <p className="text-sm opacity-75">{entry.startTime} - {entry.endTime}</p>
                            </div>
                          ))
                        ) : (
                          <div className="h-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-center">
                            <Plus className="w-4 h-4 text-slate-300" />
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Add */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-6"
        >
          <Button
            size="lg"
            className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Neuer Eintrag
          </Button>
        </motion.div>
      </main>
    </div>
  )
}
