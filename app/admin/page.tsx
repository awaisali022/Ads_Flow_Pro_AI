'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAdsStore } from '@/stores/adsStore'
import { AdCard } from '@/components/AdCard'

export default function AdminPanel() {
  const [user, setUser] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const { ads, loading, fetchAds, approveAd } = useAdsStore()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        await fetchAds(user.id, true)
        // Fetch all users
        const { data: usersData } = await supabase.from('users').select('*')
        setUsers(usersData || [])
      }
    }
    getUser()
  }, [fetchAds])

  if (!user) return <div>Please login</div>

  const totalAds = ads.length
  const pendingAds = ads.filter(ad => ad.status === 'pending').length
  const approvedAds = ads.filter(ad => ad.status === 'approved').length

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-white mb-8">Admin Panel</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white">Total Ads</h3>
            <p className="text-3xl font-bold text-secondary-400">{totalAds}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white">Pending</h3>
            <p className="text-3xl font-bold text-yellow-400">{pendingAds}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
            <h3 className="text-xl font-semibold text-white">Approved</h3>
            <p className="text-3xl font-bold text-green-400">{approvedAds}</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-4">User Management</h2>
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 mb-8">
          <div className="overflow-x-auto">
            <table className="w-full text-white">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">Email</th>
                  <th className="text-left py-2">Role</th>
                  <th className="text-left py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/10">
                    <td className="py-2">{u.name}</td>
                    <td className="py-2">{u.email}</td>
                    <td className="py-2">{u.role}</td>
                    <td className="py-2">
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
                            // Refresh users
                            const { data: usersData } = await supabase.from('users').select('*')
                            setUsers(usersData || [])
                          }
                        }}
                        className="bg-white/20 text-white rounded px-2 py-1"
                      >
                        <option value="client">Client</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ads.map((ad) => (
            <div key={ad.id}>
              <AdCard ad={ad} />
              <div className="mt-2 space-x-2">
                {ad.status === 'pending' && (
                  <button
                    onClick={() => approveAd(ad.id)}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                  >
                    Approve
                  </button>
                )}
                <span className="text-white text-sm">Status: {ad.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}