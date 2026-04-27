'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAdsStore } from '@/stores/adsStore'
import { useRouter } from 'next/navigation'
import { AdCard } from '@/components/AdCard'
import { motion } from 'framer-motion'
import { UsersIcon, MegaphoneIcon, ClockIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

export default function AdminPanel() {
  const [user, setUser] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const { ads, totalAdsCount, totalUsersCount, loading, fetchAds, approveAd, deleteAd, rejectAd } = useAdsStore()

  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/admin/login')
        return
      }

      // Fetch user profile to check role
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
        await supabase.auth.signOut()
        router.push('/admin/login')
        return
      }

      setUser(user)
      await fetchAds(user.id, true)
      
      // Fetch all users
      const { data: usersData } = await supabase.from('users').select('*')
      setUsers(usersData || [])
    }
    getUser()
  }, [fetchAds, router])

  if (!user) return (
    <div className="min-h-screen bg-primary-900 flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-white text-xl font-medium">Verifying Administrative Access...</p>
    </div>
  )

  const pendingAds = ads.filter(ad => ad.status === 'pending')
  const approvedAds = ads.filter(ad => ad.status === 'approved')

  const stats = [
    { name: 'Total Ads', value: totalAdsCount, icon: MegaphoneIcon, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { name: 'Total Users', value: totalUsersCount, icon: UsersIcon, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { name: 'Pending Review', value: pendingAds.length, icon: ClockIcon, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { name: 'Approved Ads', value: approvedAds.length, icon: CheckCircleIcon, color: 'text-green-400', bg: 'bg-green-500/10' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 pb-20">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400 mb-12 text-center">
          Admin Control Center
        </h1>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {stats.map((stat) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden group"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-500`} />
              <stat.icon className={`w-8 h-8 ${stat.color} mb-4`} />
              <h3 className="text-lg font-medium text-primary-200 mb-1">{stat.name}</h3>
              <p className="text-4xl font-black text-white">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* User Management */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center">
            <UsersIcon className="w-8 h-8 mr-3 text-primary-400" />
            User Management
          </h2>
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/10 text-primary-200 border-b border-white/10">
                    <th className="px-6 py-4 font-semibold">User</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Joined</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-white font-medium">{u.name}</span>
                          <span className="text-primary-300 text-sm">{u.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                          u.role === 'admin' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          u.role === 'moderator' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                          'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-primary-200 text-sm">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            const { error } = await supabase
                              .from('users')
                              .update({ role: e.target.value })
                              .eq('id', u.id)
                            if (error) {
                              console.error('Error updating role:', error)
                            } else {
                              const { data: usersData } = await supabase.from('users').select('*')
                              setUsers(usersData || [])
                            }
                          }}
                          className="bg-white/10 text-white rounded-xl px-4 py-2 text-sm border border-white/10 focus:ring-2 focus:ring-primary-500 outline-none cursor-pointer"
                        >
                          <option value="client" className="bg-primary-900">Client</option>
                          <option value="moderator" className="bg-primary-900">Moderator</option>
                          <option value="admin" className="bg-primary-900">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Ad Management */}
        <div>
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center">
            <MegaphoneIcon className="w-8 h-8 mr-3 text-primary-400" />
            Ad Review Queue
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ads.map((ad) => (
              <div key={ad.id} className="relative group">
                <AdCard ad={ad} />
                <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  {ad.status === 'pending' && (
                    <>
                      <button
                        onClick={() => approveAd(ad.id)}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-green-500/20 transition-all"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectAd(ad.id)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-yellow-500/20 transition-all"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this ad permanently?')) {
                        deleteAd(ad.id)
                      }
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-red-500/20 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}