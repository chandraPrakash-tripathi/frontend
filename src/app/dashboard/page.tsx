'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated, getUser } from '@/lib/auth'
import Sidebar from '@/components/dashboard/Sidebar'
import TopBar from '@/components/dashboard/Topbar'
import { Briefcase, CheckCircle, Clock, TrendingUp } from 'lucide-react'

const stats = [
  { label: 'Jobs Scanned', value: '0', icon: Briefcase, color: 'text-violet-400' },
  { label: 'Applied', value: '0', icon: CheckCircle, color: 'text-green-400' },
  { label: 'Pending Review', value: '0', icon: Clock, color: 'text-amber-400' },
  { label: 'Success Rate', value: '0%', icon: TrendingUp, color: 'text-blue-400' },
]

export default function DashboardPage() {
  const router = useRouter()
  interface User {
    name?: string;
    // Add other user properties as needed
  }

  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/')
      return
    }
    Promise.resolve().then(() => setUser(getUser()))
  }, [router])

  if (!user) return null

  return (
    <div className="min-h-screen bg-[#0f1117] flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar title="Dashboard" />
        <main className="flex-1 p-6">

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">
              Welcome back, {user.name?.split(' ')[0]} 👋
            </h2>
            <p className="text-gray-400 mt-1 text-sm">
              Your autonomous job agent is ready. Configure preferences to get started.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className="bg-[#1a1d27] border border-gray-800 rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-sm">{stat.label}</span>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div className="text-3xl font-bold text-white">{stat.value}</div>
                </div>
              )
            })}
          </div>

          {/* Agent Status Card */}
          <div className="bg-[#1a1d27] border border-gray-800 rounded-2xl p-6 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold mb-1">Agent Status</h3>
                <p className="text-gray-400 text-sm">
                  Configure your preferences to enable the autonomous agent
                </p>
              </div>
              <div className="flex items-center gap-2 bg-gray-800 px-4 py-2 rounded-xl">
                <div className="w-2 h-2 rounded-full bg-gray-500" />
                <span className="text-gray-400 text-sm font-medium">Inactive</span>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/dashboard/preferences')}
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-2xl p-5 text-left transition-all duration-200"
            >
              <div className="font-semibold mb-1">Set Preferences</div>
              <div className="text-violet-200 text-sm">Configure target roles, skills, salary</div>
            </button>
            <button
              onClick={() => router.push('/dashboard/agent')}
              className="bg-[#1a1d27] border border-gray-800 hover:border-gray-600 text-white rounded-2xl p-5 text-left transition-all duration-200"
            >
              <div className="font-semibold mb-1">Connect Platforms</div>
              <div className="text-gray-400 text-sm">Login to Naukri, LinkedIn, Indeed</div>
            </button>
          </div>

        </main>
      </div>
    </div>
  )
}