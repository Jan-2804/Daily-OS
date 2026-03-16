'use client'

import { Sidebar } from '@/components/dashboard/sidebar'
import { Dashboard } from '@/components/dashboard/dashboard'

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Dashboard Content */}
      <Dashboard />
    </div>
  )
}
