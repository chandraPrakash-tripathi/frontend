'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useGoogleLogin } from '@react-oauth/google'
import api from '@/lib/axios'
import { saveToken, saveUser, isAuthenticated } from '@/lib/auth'

export default function LoginPage() {
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/dashboard')
    }
  }, [router])

  const login = useGoogleLogin({
  onSuccess: async (tokenResponse) => {
    try {
      // Send access_token to backend
      // Backend will verify via Google userinfo endpoint
      console.log('API URL:', process.env.NEXT_PUBLIC_API_URL)
      console.log('Token:', tokenResponse.access_token)
      const { data } = await api.post('/auth/google', {
        id_token: tokenResponse.access_token,
      })
      saveToken(data.access_token)
      saveUser({
        id: data.user_id,
        email: data.email,
        name: data.name,
        picture: data.picture,
      })
      router.push('/dashboard')
    } catch (err) {
      console.error('Login failed:', err)
    }
  },
  onError: (err) => console.error(err),
})

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
      <div className="w-full max-w-md px-8">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br from-violet-600 to-indigo-600 mb-4">
            <span className="text-white text-2xl font-bold">N</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Naukri AI</h1>
          <p className="text-gray-400 mt-2 text-sm">
            Autonomous Job Application Agent
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#1a1d27] border border-gray-800 rounded-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-2">
            Welcome back
          </h2>
          <p className="text-gray-400 text-sm mb-8">
            Sign in to manage your job agent, set preferences, and track applications.
          </p>

          {/* Google Sign In Button */}
          <button
            onClick={() => login()}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-gray-900 font-medium py-3 px-4 rounded-xl transition-all duration-200"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-gray-600 text-xs mt-6">
            By signing in, you agree to our Terms of Service
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          {[
            { icon: '🤖', label: 'Auto Apply' },
            { icon: '🎯', label: 'AI Scoring' },
            { icon: '📱', label: 'Telegram Alerts' },
          ].map((f) => (
            <div key={f.label} className="text-center">
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-gray-500 text-xs">{f.label}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}