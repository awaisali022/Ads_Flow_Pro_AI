'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useToastStore } from '@/components/Toast'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [role, setRole] = useState('client')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const router = useRouter()
  const { addToast } = useToastStore()

  const calculatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    setPasswordStrength(strength)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage('')

    try {
      const normalizedEmail = email.trim().toLowerCase()

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            name,
            role, // User metadata mein role save kar rahe hain
          },
        },
      })

      if (error) {
        if (error.message.includes('rate limit')) {
          setErrorMessage('Too many registration attempts. Please try again later.');
        } else {
          setErrorMessage(error.message)
        }
        return
      }

      if (data.user?.id) {
        // Upsert the profile into the users table with selected role
        await supabase.from('users').upsert({
          id: data.user.id,
          name,
          email: normalizedEmail,
          role: role,
        })
      }

      // Supabase returns a session if email confirmations are OFF.
      // If email confirmations are ON, session will be null.
      if (data.session) {
        addToast('Account created and logged in successfully!', 'success')
        router.push('/dashboard')
        return
      }

      addToast('Registration successful! Please check your email to verify your account.', 'success')
      router.push('/auth/login')
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Register karte waqt network error aaya.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 w-full max-w-md shadow-2xl border border-white/10">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">Create Account</h1>
        <p className="text-primary-200 text-center mb-6">Join AdFlow Pro today</p>
        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            required
          />
          <input
            type="password"
            placeholder="Password (min. 8 chars, uppercase, lowercase, number)"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              calculatePasswordStrength(e.target.value)
            }}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            required
          />

          <div className="relative">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all appearance-none cursor-pointer"
              required
            >
              <option value="client" className="bg-primary-900 text-white">Register as Buyer / Seller</option>
              <option value="admin" className="bg-primary-900 text-white">Register as Admin</option>
              <option value="moderator" className="bg-primary-900 text-white">Register as Moderator</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary-300" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          {password && (
            <div className="mt-2">
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={`h-2 flex-1 rounded ${
                      level <= passwordStrength
                        ? passwordStrength <= 2
                          ? 'bg-red-500'
                          : passwordStrength <= 3
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                        : 'bg-gray-600'
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm mt-1 text-primary-200">
                {passwordStrength <= 2
                  ? 'Weak'
                  : passwordStrength <= 3
                  ? 'Medium'
                  : 'Strong'}
              </p>
            </div>
          )}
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
            disabled={loading || passwordStrength < 3}
            className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-primary-500/50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-all transform active:scale-[0.98]"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <p className="mt-6 text-center text-primary-200 text-sm">
          Already have an account?{' '}
          <a href="/auth/login" className="text-white hover:underline font-medium">
            Sign In here
          </a>
        </p>
      </div>
    </div>
  )
}
