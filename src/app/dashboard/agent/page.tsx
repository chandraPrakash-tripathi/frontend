'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'
import api from '@/lib/axios'
import Sidebar from '@/components/dashboard/Sidebar'
import TopBar from '@/components/dashboard/Topbar'
import {
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
  RefreshCw,
  Unlink,
} from 'lucide-react'

interface SessionStatus {
  platform: string
  connected: boolean
  last_used_at: string | null
}

const PLATFORM_META: Record<
  string,
  { label: string; color: string; hint: string }
> = {
  naukri: {
    label: 'Naukri.com',
    color: 'text-blue-400',
    hint: 'Log in with your Naukri account in the browser that opens',
  },
  linkedin: {
    label: 'LinkedIn',
    color: 'text-sky-400',
    hint: 'Log in with your LinkedIn account in the browser that opens',
  },
  indeed: {
    label: 'Indeed',
    color: 'text-indigo-400',
    hint: 'Log in with your Indeed account in the browser that opens',
  },
}

export default function AgentPage() {
  const router = useRouter()
  const [statuses, setStatuses] = useState<SessionStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState<string | null>(null)
  const [disconnecting, setDisconnecting] = useState<string | null>(null)
  const [message, setMessage] = useState<{
    text: string
    type: 'success' | 'error' | 'info'
  } | null>(null)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/')
      return
    }
    fetchStatus()
  }, [router])

  const fetchStatus = async () => {
    try {
      const { data } = await api.get('/sessions/status')
      setStatuses(data)
    } catch (err) {
      console.error('Failed to fetch session status:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setLoading(true)
    await fetchStatus()
    setLoading(false)
  }

  const handleConnect = async (platform: string) => {
    setConnecting(platform)
    setMessage(null)
    try {
      await api.post(`/sessions/login/${platform}`)
      setMessage({
        text: `Browser opened for ${PLATFORM_META[platform].label}. Log in then click "I've logged in ✓"`,
        type: 'info',
      })

      // Poll every 5s for up to 3 minutes
      let attempts = 0
      const maxAttempts = 36

      const poll = setInterval(async () => {
        attempts++
        try {
          const { data: freshStatuses } = await api.get('/sessions/status')
          setStatuses(freshStatuses)

          const updated = freshStatuses.find(
            (s: SessionStatus) => s.platform === platform
          )

          if (updated?.connected) {
            clearInterval(poll)
            setConnecting(null)
            setMessage({
              text: `✓ Successfully connected to ${PLATFORM_META[platform].label}!`,
              type: 'success',
            })
          } else if (attempts >= maxAttempts) {
            clearInterval(poll)
            setConnecting(null)
            setMessage({
              text: 'Timed out. If you logged in, click Refresh Status.',
              type: 'error',
            })
          }
        } catch (err) {
          console.error('Polling error:', err)
        }
      }, 5000)
    } catch {
      setMessage({
        text: 'Failed to open browser. Is the backend running?',
        type: 'error',
      })
      setConnecting(null)
    }
  }

  const handleConfirmLogin = async (platform: string) => {
    setMessage({
      text: `Saving session for ${PLATFORM_META[platform].label}...`,
      type: 'info',
    })
    try {
      await api.post(`/sessions/confirm/${platform}`)
      // Wait 3s for playwright to save cookies then refresh
      setTimeout(async () => {
        const { data: freshStatuses } = await api.get('/sessions/status')
        setStatuses(freshStatuses)
        const updated = freshStatuses.find(
          (s: SessionStatus) => s.platform === platform
        )
        setConnecting(null)
        if (updated?.connected) {
          setMessage({
            text: `✓ Connected to ${PLATFORM_META[platform].label}!`,
            type: 'success',
          })
        } else {
          setMessage({
            text: 'Session saved. Click Refresh Status to verify.',
            type: 'info',
          })
        }
      }, 4000)
    } catch (err) {
      console.error('Confirm error:', err)
      setMessage({ text: 'Failed to confirm login', type: 'error' })
    }
  }

  const handleDisconnect = async (platform: string) => {
    setDisconnecting(platform)
    try {
      await api.delete(`/sessions/disconnect/${platform}`)
      await fetchStatus()
      setMessage({
        text: `Disconnected from ${PLATFORM_META[platform].label}`,
        type: 'info',
      })
    } catch {
      setMessage({ text: 'Failed to disconnect', type: 'error' })
    } finally {
      setDisconnecting(null)
    }
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Never'
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f1117] flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar title="Agent & Platforms" />
        <main className="flex-1 p-6 max-w-3xl">

          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">
              Platform Connections
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Connect your job platform accounts. The agent will use these
              sessions to scan and apply.
            </p>
          </div>

          {/* Message Banner */}
          {message && (
            <div
              className={`mb-4 rounded-xl px-4 py-3 text-sm border ${
                message.type === 'success'
                  ? 'bg-green-500/10 border-green-500/20 text-green-400'
                  : message.type === 'error'
                  ? 'bg-red-500/10 border-red-500/20 text-red-400'
                  : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* How it works */}
          <div className="bg-[#1a1d27] border border-gray-800 rounded-2xl p-5 mb-6">
            <h3 className="text-white font-medium mb-3">How it works</h3>
            <div className="space-y-2">
              {[
                '1. Click "Connect" on any platform below',
                '2. A Chrome window opens — log in with your account normally',
                '3. After logging in, click "I\'ve logged in ✓" button',
                '4. Your session is saved and reused for all future scans',
              ].map((step) => (
                <p key={step} className="text-gray-400 text-sm">
                  {step}
                </p>
              ))}
            </div>
          </div>

          {/* Platform Cards */}
          <div className="space-y-4">
            {statuses.map((status) => {
              const meta = PLATFORM_META[status.platform]
              const isConnectingThis = connecting === status.platform
              const isDisconnectingThis = disconnecting === status.platform

              return (
                <div
                  key={status.platform}
                  className="bg-[#1a1d27] border border-gray-800 rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    {/* Left — status + label */}
                    <div className="flex items-center gap-4">
                      {status.connected ? (
                        <CheckCircle className="w-6 h-6 text-green-400 shrink-0" />
                      ) : (
                        <XCircle className="w-6 h-6 text-gray-600 shrink-0" />
                      )}
                      <div>
                        <div className={`font-semibold ${meta.color}`}>
                          {meta.label}
                        </div>
                        <div className="text-gray-500 text-xs mt-0.5">
                          {status.connected
                            ? `Last used: ${formatDate(status.last_used_at)}`
                            : meta.hint}
                        </div>
                      </div>
                    </div>

                    {/* Right — action buttons */}
                    <div className="flex items-center gap-2">
                      {status.connected ? (
                        <>
                          <button
                            onClick={() => handleConnect(status.platform)}
                            disabled={!!connecting}
                            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-all"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Refresh
                          </button>
                          <button
                            onClick={() => handleDisconnect(status.platform)}
                            disabled={!!disconnecting}
                            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/40 px-3 py-1.5 rounded-lg transition-all"
                          >
                            {isDisconnectingThis ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Unlink className="w-3 h-3" />
                            )}
                            Disconnect
                          </button>
                        </>
                      ) : isConnectingThis ? (
                        // ── CONNECTING STATE ──
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2 text-amber-400 text-sm">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Browser open — log in now
                          </div>
                          <button
                            onClick={() =>
                              handleConfirmLogin(status.platform)
                            }
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
                          >
                            <CheckCircle className="w-4 h-4" />
                            I&apos;ve logged in ✓
                          </button>
                        </div>
                      ) : (
                        // ── DEFAULT CONNECT BUTTON ──
                        <button
                          onClick={() => handleConnect(status.platform)}
                          disabled={!!connecting}
                          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Connect
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Connected badge */}
                  {status.connected && (
                    <div className="mt-3 pt-3 border-t border-gray-800">
                      <span className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-400 text-xs px-2.5 py-1 rounded-lg border border-green-500/20">
                        <CheckCircle className="w-3 h-3" />
                        Session active — ready for scanning
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Refresh all button */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh status
            </button>
          </div>

        </main>
      </div>
    </div>
  )
}