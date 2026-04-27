'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { MegaphoneIcon, UserIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'

export function Navigation() {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const router = useRouter()
  const pathname = usePathname()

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

  const navLinks = [
    { name: 'Marketplace', href: '/marketplace' },
    { name: 'Dashboard', href: '/dashboard', authRequired: true },
    { name: 'Moderator', href: '/moderator', roleRequired: 'moderator' },
    { name: 'Admin', href: '/admin', roleRequired: 'admin' },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-primary-950/80 backdrop-blur-xl border-b border-white/10 shadow-2xl">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2 text-2xl font-black text-white hover:opacity-80 transition-opacity">
            <MegaphoneIcon className="w-8 h-8 text-primary-500" />
            <span>AdFlow <span className="text-primary-500">Pro</span></span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => {
              if (link.authRequired && !user) return null
              if (link.roleRequired && userProfile?.role !== link.roleRequired) return null
              
              const isActive = pathname === link.href
              
              return (
                <Link 
                  key={link.name} 
                  href={link.href} 
                  className={`text-sm font-bold tracking-wide uppercase transition-all hover:text-primary-400 ${isActive ? 'text-primary-500' : 'text-primary-100'}`}
                >
                  {link.name}
                  {isActive && <motion.div layoutId="activeNav" className="h-0.5 bg-primary-500 mt-1" />}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-6">
                <div className="hidden lg:flex flex-col items-end">
                  <span className="text-white text-sm font-bold">{userProfile?.name}</span>
                  <span className="text-primary-400 text-xs uppercase tracking-tighter font-black">{userProfile?.role}</span>
                </div>
                <div className="h-10 w-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center border border-white/20 shadow-lg">
                  <UserIcon className="w-6 h-6 text-white" />
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all border border-red-500/20 group"
                  title="Logout"
                >
                  <ArrowRightOnRectangleIcon className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-6">
                <Link
                  href="/auth/login"
                  className="text-white text-sm font-bold hover:text-primary-400 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all transform hover:scale-105 shadow-lg shadow-primary-500/25"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}