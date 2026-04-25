'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAdsStore } from '@/stores/adsStore'
import { AdCard } from '@/components/AdCard'
import { AdForm } from '@/components/AdForm'
import { useToastStore } from '@/components/Toast'
import { Ad } from '@/types'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const { ads, loading, fetchAds, createAd, updateAd, deleteAd, subscribeToAds } = useAdsStore()
  const { addToast } = useToastStore()
  const [showForm, setShowForm] = useState(false)
  const [editingAd, setEditingAd] = useState<Ad | null>(null)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (!user) {
        setAuthLoading(false)
        router.push('/auth/login')
        return
      }

      await fetchAds(user.id)
      const unsubscribe = subscribeToAds(user.id)
      setAuthLoading(false)
      return unsubscribe
    }

    let cleanup: (() => void) | undefined

    getUser().then((unsubscribe) => {
      cleanup = unsubscribe
    })

    return () => {
      cleanup?.()
    }
  }, [fetchAds, router, subscribeToAds])

  const handleUpdateAd = async (adData: Omit<Ad, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    try {
      if (editingAd) {
        await updateAd(editingAd.id, adData)
        addToast('Ad updated successfully!', 'success')
        setEditingAd(null)
        setShowForm(false)
      }
    } catch (error) {
      addToast('Failed to update ad', 'error')
    }
  }

  const handleCreateAd = async (adData: Omit<Ad, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    try {
      await createAd(adData)
      addToast('Ad created successfully!', 'success')
      setShowForm(false)
    } catch (error) {
      addToast('Failed to create ad', 'error')
    }
  }

  const handleDeleteAd = async (id: string) => {
    try {
      await deleteAd(id)
      addToast('Ad deleted successfully!', 'success')
    } catch (error) {
      addToast('Failed to delete ad', 'error')
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 flex items-center justify-center">
        <p className="text-lg text-white">{loading ? 'Loading dashboard...' : 'Checking account...'}</p>
      </div>
    )
  }

  const userAds = ads.filter(ad => ad.user_id === user.id)
  const totalAds = userAds.length
  const pendingAds = userAds.filter(ad => ad.status === 'pending').length
  const approvedAds = userAds.filter(ad => ad.status === 'approved').length

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-white mb-8">Dashboard</h1>
        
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

        <button
          onClick={() => {
            setEditingAd(null)
            setShowForm(!showForm)
          }}
          className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-lg mb-8"
        >
          {showForm ? 'Cancel' : 'Create New Ad'}
        </button>

        {showForm && <AdForm onSubmit={editingAd ? handleUpdateAd : handleCreateAd} onClose={() => setShowForm(false)} initialData={editingAd || undefined} />}

        <h2 className="text-2xl font-bold text-white mb-4">My Ads</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userAds.map((ad) => (
            <div key={ad.id}>
              <AdCard ad={ad} />
              <div className="mt-2 space-x-2">
                <button
                  onClick={() => {
                    setEditingAd(ad)
                    setShowForm(true)
                  }}
                  className="bg-secondary-500 hover:bg-secondary-600 text-white px-3 py-1 rounded text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteAd(ad.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
