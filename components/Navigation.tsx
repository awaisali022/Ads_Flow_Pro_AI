'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export function Navigation() {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()
        setUserProfile(profile)
      }
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => setUserProfile(data))
      } else {
        setUserProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="bg-white/10 backdrop-blur-sm border-b border-white/20">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-white">
            AdFlow Pro
          </Link>
          
          <div className="flex items-center space-x-6">
            <Link href="/marketplace" className="text-white hover:text-primary-200 transition-colors">
              Marketplace
            </Link>
            
            {user ? (
              <>
                <Link href="/dashboard" className="text-white hover:text-primary-200 transition-colors">
                  Dashboard
                </Link>
                
                {userProfile?.role === 'moderator' && (
                  <Link href="/moderator" className="text-white hover:text-primary-200 transition-colors">
                    Moderator
                  </Link>
                )}
                
                {userProfile?.role === 'admin' && (
                  <Link href="/admin" className="text-white hover:text-primary-200 transition-colors">
                    Admin
                  </Link>
                )}
                
                <span className="text-primary-200">Welcome, {userProfile?.name}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="space-x-4">
                <Link
                  href="/auth/login"
                  className="text-white hover:text-primary-200 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}