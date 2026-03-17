'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Download, FileArchive, CheckCircle2, Folder, Code, Database } from 'lucide-react'

export default function DownloadPage() {
  const handleDownload = () => {
    // Direkter Download-Link
    const link = document.createElement('a')
    link.href = '/daily-os-app.zip'
    link.download = 'daily-os-app.zip'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const features = [
    { icon: Folder, text: '90+ TypeScript/TSX Dateien' },
    { icon: Database, text: '26 Prisma Database Models' },
    { icon: Code, text: '8 Zustand Stores mit Persistenz' },
    { icon: CheckCircle2, text: '6 Hauptmodule' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="w-full max-w-lg border-0 shadow-2xl bg-slate-800/50 backdrop-blur-xl">
          <CardContent className="p-8 text-center">
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25"
            >
              <FileArchive className="w-12 h-12 text-white" />
            </motion.div>

            {/* Title */}
            <h1 className="text-3xl font-bold text-white mb-2">
              Daily-OS App
            </h1>
            <p className="text-slate-400 mb-6">
              Vollständige Produktivitäts-App herunterladen
            </p>

            {/* Size Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-700/50 text-slate-300 text-sm mb-6">
              <FileArchive className="w-4 h-4" />
              <span>799 KB • ZIP-Archiv</span>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-slate-700/30 text-slate-300 text-sm"
                  >
                    <Icon className="w-4 h-4 text-emerald-400" />
                    <span>{feature.text}</span>
                  </motion.div>
                )
              })}
            </div>

            {/* Download Button */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                onClick={handleDownload}
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25"
              >
                <Download className="w-5 h-5 mr-2" />
                ZIP-Datei herunterladen
              </Button>
            </motion.div>

            {/* Instructions */}
            <div className="mt-6 p-4 rounded-lg bg-slate-700/20 text-left">
              <p className="text-xs text-slate-400 font-medium mb-2">Nach dem Download:</p>
              <code className="text-xs text-slate-300 block">
                unzip daily-os-app.zip && cd my-project && npm install
              </code>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
