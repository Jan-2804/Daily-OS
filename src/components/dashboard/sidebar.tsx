'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useUIStore, useGamificationStore } from '@/stores'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  BookOpen,
  Timer,
  Calendar,
  BarChart3,
  Settings,
  Menu,
  Zap,
  Trophy,
  Star,
  ChevronRight,
  Sparkles,
  Download,
  MessageSquare,
  GraduationCap
} from 'lucide-react'
import type { ActiveModule } from '@/types'
import Link from 'next/link'

interface NavItem {
  id: ActiveModule
  label: string
  icon: React.ReactNode
  color: string
  href: string
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, color: 'text-emerald-500', href: '/' },
  { id: 'tasks', label: 'Aufgaben', icon: <CheckSquare className="h-5 w-5" />, color: 'text-amber-500', href: '/aufgaben' },
  { id: 'habits', label: 'Habits', icon: <Target className="h-5 w-5" />, color: 'text-violet-500', href: '/habits' },
  { id: 'journal', label: 'Journal', icon: <BookOpen className="h-5 w-5" />, color: 'text-rose-500', href: '/journal' },
  { id: 'focus', label: 'Fokus', icon: <Timer className="h-5 w-5" />, color: 'text-cyan-500', href: '/fokus' },
  { id: 'calendar', label: 'Kalender', icon: <Calendar className="h-5 w-5" />, color: 'text-orange-500', href: '/kalender' },
  { id: 'ai-chat', label: 'KI-Chat', icon: <MessageSquare className="h-5 w-5" />, color: 'text-violet-500', href: '/ki-chat' },
  { id: 'learning', label: 'Lernen', icon: <GraduationCap className="h-5 w-5" />, color: 'text-amber-500', href: '/lernen' },
  { id: 'stats', label: 'Statistiken', icon: <BarChart3 className="h-5 w-5" />, color: 'text-teal-500', href: '/statistiken' },
  { id: 'settings', label: 'Einstellungen', icon: <Settings className="h-5 w-5" />, color: 'text-slate-500', href: '/einstellungen' },
]

interface NavContentProps {
  activeModule: ActiveModule
  onNavClick: (moduleId: ActiveModule) => void
  points: number
  level: number
  levelProgress: number
  pointsToNextLevel: number
}

function NavContent({ activeModule, onNavClick, points, level, levelProgress, pointsToNextLevel }: NavContentProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <motion.div
              className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border-2 border-white dark:border-slate-900"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Daily-OS</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Produktivitats-App</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 p-3">
        <nav className="space-y-1">
          {navItems.map((item, index) => {
            const isActive = activeModule === item.id
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link href={item.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start gap-3 px-3 py-2.5 h-auto font-normal transition-all duration-200",
                      isActive
                        ? "bg-slate-100 dark:bg-slate-800 shadow-sm"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    )}
                    onClick={() => onNavClick(item.id)}
                  >
                    <span className={cn(
                      "transition-colors duration-200",
                      isActive ? item.color : "text-slate-400"
                    )}>
                      {item.icon}
                    </span>
                    <span className={cn(
                      "flex-1 text-left transition-colors duration-200",
                      isActive
                        ? "text-slate-900 dark:text-white font-medium"
                        : "text-slate-600 dark:text-slate-400"
                    )}>
                      {item.label}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </Button>
                </Link>
              </motion.div>
            )
          })}
        </nav>
      </ScrollArea>

      {/* Gamification Section */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
        {/* Level Progress */}
        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="font-medium text-slate-900 dark:text-white">Level {level}</span>
            </div>
            <span className="text-slate-500 dark:text-slate-400 text-xs">
              {Math.round(pointsToNextLevel - (levelProgress * pointsToNextLevel / 100))} XP bis Level {level + 1}
            </span>
          </div>
          <Progress
            value={levelProgress}
            className="h-2 bg-slate-100 dark:bg-slate-800"
          />
        </motion.div>

        {/* Points */}
        <motion.div
          className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200/50 dark:border-amber-800/30"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xs text-amber-600 dark:text-amber-400">Punkte</p>
              <p className="font-bold text-amber-700 dark:text-amber-300">{points.toLocaleString()}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-amber-400" />
        </motion.div>

        {/* User Profile */}
        <motion.div
          className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Avatar className="w-10 h-10 border-2 border-emerald-500">
            <AvatarImage src="" />
            <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-medium">
              DU
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-slate-900 dark:text-white truncate">
              Willkommen!
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bereit fur heute?
            </p>
          </div>
          <Zap className="w-4 h-4 text-amber-500" />
        </motion.div>

        {/* Download Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
        >
          <Button
            asChild
            className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
          >
            <a href="/download">
              <Download className="w-4 h-4" />
              App herunterladen
            </a>
          </Button>
        </motion.div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, setActiveModule, activeModule } = useUIStore()
  const { points, level, levelProgress, pointsToNextLevel } = useGamificationStore()
  const [isMobile, setIsMobile] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleNavClick = (moduleId: ActiveModule) => {
    setActiveModule(moduleId)
    if (isMobile) {
      setMobileMenuOpen(false)
    }
  }

  // Mobile: Sheet/Drawer
  if (isMobile) {
    return (
      <>
        {/* Mobile Header */}
        <div className="fixed top-0 left-0 right-0 z-40 h-14 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 md:hidden">
          <div className="flex items-center justify-between h-full px-4">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-slate-100 dark:hover:bg-slate-800">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72">
                <NavContent
                  activeModule={activeModule}
                  onNavClick={handleNavClick}
                  points={points}
                  level={level}
                  levelProgress={levelProgress}
                  pointsToNextLevel={pointsToNextLevel}
                />
              </SheetContent>
            </Sheet>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-slate-900 dark:text-white">Daily-OS</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30">
                <Star className="w-3 h-3 text-amber-500" />
                <span className="text-xs font-medium text-amber-700 dark:text-amber-300">{points}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="h-14 md:hidden" />
      </>
    )
  }

  // Desktop: Fixed Sidebar
  return (
    <motion.aside
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 280, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-[280px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30"
    >
      <NavContent
        activeModule={activeModule}
        onNavClick={handleNavClick}
        points={points}
        level={level}
        levelProgress={levelProgress}
        pointsToNextLevel={pointsToNextLevel}
      />
    </motion.aside>
  )
}
