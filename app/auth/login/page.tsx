'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToastStore } from '@/components/Toast'
import { ShieldCheckIcon, MegaphoneIcon, UserIcon } from '@heroicons/react/24/outline'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const router = useRouter()
  const { addToast } = useToastStore()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      if (error) {
        if (error.message.includes('rate limit')) {
          setErrorMessage('Too many login attempts. Please try again later.');
        } else {
          setErrorMessage(error.message)
        }
        return
      }

      addToast('Welcome back!', 'success')
      router.push('/dashboard')
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Login karte waqt network error aaya.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 w-full max-w-md shadow-2xl border border-white/10">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">Welcome Back</h1>
        <p className="text-primary-200 text-center mb-6">Login to your AdFlow Pro account</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            required
          />
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              required
            />
            <div className="flex justify-end mt-2">
              <a href="#" className="text-sm text-primary-300 hover:text-white transition-colors">
                Forgot password?
              </a>
            </div>
          </div>
          {errorMessage && (
            <div className="rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-primary-500/50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-all transform active:scale-[0.98]"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
        
        {/* Role Quick Access Buttons */}
        <div className="mt-8 pt-8 border-t border-white/10">
          <p className="text-xs font-bold text-primary-400 uppercase tracking-widest text-center mb-4">Quick Login As</p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => {
                setEmail('admin@adflow.pro')
                setPassword('Admin123!')
              }}
              className="flex flex-col items-center gap-2 p-3 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/20 transition-all group"
            >
              <div className="p-2 bg-red-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <ShieldCheckIcon className="w-5 h-5 text-red-400" />
              </div>
              <span className="text-[10px] font-bold text-red-400 uppercase">Admin</span>
            </button>
            <button
              onClick={() => {
                setEmail('seller@adflow.pro')
                setPassword('Seller123!')
              }}
              className="flex flex-col items-center gap-2 p-3 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl border border-blue-500/20 transition-all group"
            >
              <div className="p-2 bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <MegaphoneIcon className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-[10px] font-bold text-blue-400 uppercase">Seller</span>
            </button>
            <button
              onClick={() => {
                setEmail('buyer@adflow.pro')
                setPassword('Buyer123!')
              }}
              className="flex flex-col items-center gap-2 p-3 bg-green-500/10 hover:bg-green-500/20 rounded-xl border border-green-500/20 transition-all group"
            >
              <div className="p-2 bg-green-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <UserIcon className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-[10px] font-bold text-green-400 uppercase">Buyer</span>
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-primary-200 text-sm">
          Don't have an account?{' '}
          <a href="/auth/register" className="text-white hover:underline font-medium">
            Register here
          </a>
        </p>

        <div className="mt-6 pt-6 border-t border-white/5 text-center">
          <Link href="/admin/login" className="text-primary-400 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
            <ShieldCheckIcon className="w-4 h-4" />
            Admin Portal Login
          </Link>
        </div>
      </div>
    </div>
  )
}
