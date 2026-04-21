'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAdsStore } from '@/stores/adsStore'
import { AdCard } from '@/components/AdCard'
import { useToastStore } from '@/components/Toast'

export default function ModeratorPanel() {
  const [user, setUser] = useState<any>(null)
  const { ads, loading, fetchAds, approveAd, rejectAd } = useAdsStore()
  const { addToast } = useToastStore()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) fetchAds(user.id, true) // Admin fetch
    }
    getUser()
  }, [fetchAds])

  const handleApprove = async (id: string) => {
    try {
      await approveAd(id)
      addToast('Ad approved successfully!', 'success')
    } catch (error) {
      addToast('Failed to approve ad', 'error')
    }
  }

  const handleReject = async (id: string) => {
    try {
      await rejectAd(id)
      addToast('Ad rejected successfully!', 'success')
    } catch (error) {
      addToast('Failed to reject ad', 'error')
    }
  }

  const pendingAds = ads.filter(ad => ad.status === 'pending')

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-white mb-8">Moderator Panel</h1>
        
        <h2 className="text-2xl font-bold text-white mb-4">Pending Ads</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingAds.map((ad) => (
            <div key={ad.id}>
              <AdCard ad={ad} />
              <div className="mt-2 space-x-2">
                <button
                  onClick={() => handleApprove(ad.id)}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(ad.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}