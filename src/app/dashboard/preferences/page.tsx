'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'
import api from '@/lib/axios'
import { Preferences } from '@/types'
import Sidebar from '@/components/dashboard/Sidebar'
import TopBar from '@/components/dashboard/Topbar'
import TagInput from '@/components/dashboard/TagInput'
import Section from '@/components/dashboard/Section'
import { Save, Loader2, CheckCircle } from 'lucide-react'

const PLATFORMS = [
  { id: 'naukri', label: 'Naukri.com', color: 'bg-blue-500' },
  { id: 'linkedin', label: 'LinkedIn', color: 'bg-sky-500' },
  { id: 'indeed', label: 'Indeed', color: 'bg-indigo-500' },
]

export default function PreferencesPage() {
  const router = useRouter()
  const [prefs, setPrefs] = useState<Preferences | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/')
      return
    }
    fetchPreferences()
  }, [router])

  const fetchPreferences = async () => {
    try {
      const { data } = await api.get('/preferences')
      setPrefs(data)
    } catch {
      setError('Failed to load preferences')
    } finally {
      setLoading(false)
    }
  }

  const update = (
    field: keyof Preferences,
    value: Preferences[keyof Preferences]
  ) => {
    if (!prefs) return
    setPrefs({ ...prefs, [field]: value })
    setSaved(false)
  }

  const togglePlatform = (id: string) => {
    if (!prefs) return
    const current = prefs.platforms
    const updated = current.includes(id)
      ? current.filter((p) => p !== id)
      : [...current, id]
    update('platforms', updated)
  }

  const handleSave = async () => {
    if (!prefs) return
    setSaving(true)
    setError('')
    try {
      const { data } = await api.put('/preferences', {
        target_roles: prefs.target_roles,
        required_skills: prefs.required_skills,
        preferred_locations: prefs.preferred_locations,
        experience_min: prefs.experience_min,
        experience_max: prefs.experience_max,
        min_salary_lpa: prefs.min_salary_lpa,
        company_blacklist: prefs.company_blacklist,
        platforms: prefs.platforms,
        min_score: prefs.min_score,
        scan_interval_hours: prefs.scan_interval_hours,
        agent_enabled: prefs.agent_enabled,
      })
      setPrefs(data)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Failed to save preferences')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    )
  }

  if (!prefs) return null

  return (
    <div className="min-h-screen bg-[#0f1117] flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar title="Preferences" />
        <main className="flex-1 p-6 max-w-4xl">

          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Agent Preferences</h2>
              <p className="text-gray-400 text-sm mt-1">
                Configure how the agent searches and applies for jobs
              </p>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-xl transition-all duration-200"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">

            {/* Agent Toggle */}
            <Section
              title="Agent Status"
              description="Enable or disable the autonomous job application agent"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white text-sm font-medium">
                    Autonomous Agent
                  </div>
                  <div className="text-gray-500 text-xs mt-0.5">
                    When enabled, the agent scans and notifies you on Telegram
                  </div>
                </div>
                <button
                  onClick={() => update('agent_enabled', !prefs.agent_enabled)}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                    prefs.agent_enabled ? 'bg-violet-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                      prefs.agent_enabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </Section>

            {/* Target Roles & Skills */}
            <Section
              title="Job Targeting"
              description="Define what roles and skills to search for"
            >
              <div className="space-y-4">
                <TagInput
                  label="Target Roles"
                  placeholder="e.g. Software Engineer, Backend Developer..."
                  tags={prefs.target_roles}
                  onChange={(tags) => update('target_roles', tags)}
                  hint="Press Enter or comma to add"
                />
                <TagInput
                  label="Required Skills"
                  placeholder="e.g. Python, React, PostgreSQL..."
                  tags={prefs.required_skills}
                  onChange={(tags) => update('required_skills', tags)}
                  hint="Press Enter or comma to add"
                />
                <TagInput
                  label="Preferred Locations"
                  placeholder="e.g. Bangalore, Remote, Mumbai..."
                  tags={prefs.preferred_locations}
                  onChange={(tags) => update('preferred_locations', tags)}
                  hint="Press Enter or comma to add"
                />
              </div>
            </Section>

            {/* Experience & Salary */}
            <Section
              title="Experience & Salary"
              description="Set your experience range and minimum expected salary"
            >
              <div className="space-y-6">

                {/* Experience Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Experience Range
                    <span className="text-violet-400 ml-2">
                      {prefs.experience_min} – {prefs.experience_max} years
                    </span>
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Min Years</label>
                      <input
                        type="number"
                        min={0}
                        max={prefs.experience_max}
                        value={prefs.experience_min}
                        onChange={(e) => update('experience_min', Number(e.target.value))}
                        className="w-full bg-[#0f1117] border border-gray-700 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Max Years</label>
                      <input
                        type="number"
                        min={prefs.experience_min}
                        max={50}
                        value={prefs.experience_max}
                        onChange={(e) => update('experience_max', Number(e.target.value))}
                        className="w-full bg-[#0f1117] border border-gray-700 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Salary */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Minimum Salary
                    <span className="text-violet-400 ml-2">
                      ₹{prefs.min_salary_lpa} LPA
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={prefs.min_salary_lpa}
                    onChange={(e) => update('min_salary_lpa', Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>₹0 LPA</span>
                    <span>₹100 LPA</span>
                  </div>
                </div>

              </div>
            </Section>

            {/* Platforms */}
            <Section
              title="Platforms"
              description="Select which job platforms to scan"
            >
              <div className="grid grid-cols-3 gap-3">
                {PLATFORMS.map((platform) => {
                  const active = prefs.platforms.includes(platform.id)
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => togglePlatform(platform.id)}
                      className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 ${
                        active
                          ? 'border-violet-500 bg-violet-600/10'
                          : 'border-gray-700 bg-[#0f1117] hover:border-gray-600'
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 rounded-full ${active ? platform.color : 'bg-gray-600'}`} />
                      <span className={`text-sm font-medium ${active ? 'text-white' : 'text-gray-500'}`}>
                        {platform.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Section>

            {/* Agent Settings */}
            <Section
              title="Agent Settings"
              description="Control how the agent scores and scans jobs"
            >
              <div className="space-y-6">

                {/* Min LLM Score */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Minimum Relevance Score
                    <span className="text-violet-400 ml-2">{prefs.min_score} / 10</span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={prefs.min_score}
                    onChange={(e) => update('min_score', Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>1 — Show everything</span>
                    <span>10 — Perfect match only</span>
                  </div>
                </div>

                {/* Scan Interval */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Scan Interval
                    <span className="text-violet-400 ml-2">
                      Every {prefs.scan_interval_hours}h
                    </span>
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 3, 6, 12, 24, 48, 72, 168].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => update('scan_interval_hours', h)}
                        className={`py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                          prefs.scan_interval_hours === h
                            ? 'bg-violet-600 text-white'
                            : 'bg-[#0f1117] border border-gray-700 text-gray-400 hover:border-gray-600'
                        }`}
                      >
                        {h >= 168 ? '1w' : h >= 24 ? `${h / 24}d` : `${h}h`}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </Section>

            {/* Company Blacklist */}
            <Section
              title="Company Blacklist"
              description="Jobs from these companies will be automatically skipped"
            >
              <TagInput
                label="Blacklisted Companies"
                placeholder="e.g. SpamCorp, ScamJobs Inc..."
                tags={prefs.company_blacklist}
                onChange={(tags) => update('company_blacklist', tags)}
                hint="Press Enter or comma to add"
              />
            </Section>

          </div>

          {/* Bottom Save */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Preferences'}
            </button>
          </div>

        </main>
      </div>
    </div>
  )
}


