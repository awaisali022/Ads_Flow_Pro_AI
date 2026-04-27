'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useToastStore } from '@/components/Toast'
import { ShieldCheckIcon, LockClosedIcon, EnvelopeIcon } from '@heroicons/react/24/outline'
import { motion } from 'framer-motion'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const router = useRouter()
  const { addToast } = useToastStore()

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (data.user) {
        // Verify role
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('role')
          .eq('id', data.user.id)
          .single()

        if (profileError || !profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
          await supabase.auth.signOut()
          setErrorMessage('Access Denied: You do not have administrative privileges.')
          return
        }

        addToast('Admin Authentication Successful!', 'success')
        router.push('/admin')
      }
    } catch (error) {
      setErrorMessage('A network error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary-600/20 blur-[120px] rounded-full animate-pulse" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] p-10 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
          
          <div className="flex flex-col items-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl flex items-center justify-center mb-6 shadow-2xl shadow-primary-500/20 ring-1 ring-white/20">
              <ShieldCheckIcon className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight mb-2">Admin Panel</h1>
            <p className="text-primary-300 font-medium tracking-wide uppercase text-xs">Secure Access Protocol</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-6">
            <div className="relative group">
              <EnvelopeIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400 transition-colors group-focus-within:text-white" />
              <input
                type="email"
                placeholder="Admin Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all focus:bg-white/10"
                required
              />
            </div>

            <div className="relative group">
              <LockClosedIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400 transition-colors group-focus-within:text-white" />
              <input
                type="password"
                placeholder="Security Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all focus:bg-white/10"
                required
              />
            </div>

            {errorMessage && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200 flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold transition-all transform active:scale-[0.98] shadow-xl shadow-primary-900/40 relative overflow-hidden group"
            >
              <span className="relative z-10">{loading ? 'Verifying Credentials...' : 'Authenticate Access'}</span>
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <button 
              onClick={() => router.push('/auth/login')}
              className="text-sm text-primary-400 hover:text-white transition-colors flex items-center justify-center gap-2 mx-auto font-medium"
            >
              <span>Return to Public Login</span>
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-primary-500 text-[10px] uppercase tracking-[0.2em] font-bold">
          Authorized Personnel Only • IP Logged
        </p>
      </motion.div>
    </div>
  )
}
