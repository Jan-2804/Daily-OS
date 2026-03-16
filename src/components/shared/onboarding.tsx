'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Sparkles, ChevronRight, CheckCircle2, X, Trophy, Star, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface OnboardingStep {
  title: string
  description: string
  icon: React.ReactNode
}

const steps: OnboardingStep[] = [
  {
    title: "Willkommen bei Daily-OS! 🎉",
    description: "Deine neue Produktivitäts-App für einen organisierten und erfolgreichen Tag.",
    icon: <Sparkles className="w-8 h-8 text-emerald-500" />,
  },
  {
    title: "Aufgaben verwalten ✅",
    description: "Erstelle Aufgaben, setze Prioritäten und teile Ziele mit der KI in Teilaufgaben auf.",
    icon: <CheckCircle2 className="w-8 h-8 text-amber-500" />,
  },
  {
    title: "Habits tracken 🔥",
    description: "Baue gute Gewohnheiten auf und tracke deine Streaks. Je länger, desto besser!",
    icon: <Trophy className="w-8 h-8 text-violet-500" />,
  },
  {
    title: "Punkte sammeln ⭐",
    description: "Verdiene Punkte für jede erledigte Aufgabe und steige im Level auf!",
    icon: <Star className="w-8 h-8 text-amber-500" />,
  },
]

export function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(() => {
    // Check localStorage only on client
    if (typeof window !== 'undefined') {
      const hasSeenOnboarding = localStorage.getItem('daily-os-onboarding-seen')
      return !hasSeenOnboarding
    }
    return false
  })
  const [currentStep, setCurrentStep] = useState(0)

  const handleClose = () => {
    localStorage.setItem('daily-os-onboarding-seen', 'true')
    setIsOpen(false)
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleClose()
    }
  }

  const handleSkip = () => {
    handleClose()
  }

  if (!isOpen) return null

  const step = steps[currentStep]
  const progress = ((currentStep + 1) / steps.length) * 100

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-md"
        >
          <Card className="border-0 shadow-2xl overflow-hidden">
            {/* Close Button */}
            <div className="absolute top-4 right-4">
              <Button variant="ghost" size="icon" onClick={handleSkip}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Progress */}
            <div className="px-6 pt-6">
              <Progress value={progress} className="h-1" />
            </div>

            <CardContent className="p-6 text-center">
              {/* Icon */}
              <motion.div
                key={currentStep}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center"
              >
                {step.icon}
              </motion.div>

              {/* Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    {step.title}
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mb-6">
                    {step.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Dots */}
              <div className="flex items-center justify-center gap-2 mb-6">
                {steps.map((_, index) => (
                  <motion.div
                    key={index}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      index === currentStep
                        ? "w-6 bg-emerald-500"
                        : index < currentStep
                          ? "bg-emerald-300 dark:bg-emerald-700"
                          : "bg-slate-200 dark:bg-slate-700"
                    )}
                  />
                ))}
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={handleSkip}
                  className="flex-1"
                >
                  Überspringen
                </Button>
                <Button
                  onClick={handleNext}
                  className="flex-1 gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                >
                  {currentStep === steps.length - 1 ? 'Los geht’s!' : 'Weiter'}
                  {currentStep < steps.length - 1 && <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
