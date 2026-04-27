'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAdsStore } from '@/stores/adsStore'
import { AdCard } from '@/components/AdCard'
import { AdForm } from '@/components/AdForm'
import { useToastStore } from '@/components/Toast'
import { Ad } from '@/types'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MegaphoneIcon, HeartIcon, ShieldCheckIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const { ads, favorites, totalAdsCount, loading, fetchAds, fetchFavorites, createAd, updateAd, deleteAd, subscribeToAds } = useAdsStore()
  const { addToast } = useToastStore()
  const [showForm, setShowForm] = useState(false)
  const [editingAd, setEditingAd] = useState<Ad | null>(null)
  const [activeTab, setActiveTab] = useState<'my-ads' | 'favorites'>('my-ads')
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

      const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
      setUserProfile(profile)

      const isAdmin = profile?.role === 'admin' || profile?.role === 'moderator'
      await fetchAds(user.id, isAdmin)
      await fetchFavorites()

      const unsubscribe = subscribeToAds(user.id, isAdmin)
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
  }, [fetchAds, fetchFavorites, router, subscribeToAds])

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
      addToast('Ad created successfully! It will be visible once approved.', 'success')
      setShowForm(false)
    } catch (error: any) {
      addToast(error.message || 'Failed to create ad', 'error')
    }
  }

  const handleDeleteAd = async (id: string) => {
    try {
      if (window.confirm('Are you sure you want to delete this ad?')) {
        await deleteAd(id)
        addToast('Ad deleted successfully!', 'success')
      }
    } catch (error) {
      addToast('Failed to delete ad', 'error')
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 flex items-center justify-center">
        <p className="text-lg text-white animate-pulse">{loading ? 'Loading dashboard...' : 'Checking account...'}</p>
      </div>
    )
  }

  const userAds = ads.filter(ad => ad.user_id === user.id)
  const favoriteAds = ads.filter(ad => favorites.includes(ad.id))
  const totalAds = totalAdsCount
  const pendingAds = userAds.filter(ad => ad.status === 'pending').length
  const approvedAds = userAds.filter(ad => ad.status === 'approved').length

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 pb-20">
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">
            Dashboard
          </h1>
          <button
            onClick={() => {
              setEditingAd(null)
              setShowForm(!showForm)
            }}
            className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-2xl shadow-lg shadow-primary-500/20 transition-all transform hover:scale-105 active:scale-95 font-bold"
          >
            {showForm ? 'Cancel' : 'Create New Ad'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-secondary-500/20 transition-colors" />
            <h3 className="text-lg font-medium text-primary-200 mb-2">Total Platform Ads</h3>
            <p className="text-4xl font-black text-white">{totalAds}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-yellow-500/20 transition-colors" />
            <h3 className="text-lg font-medium text-primary-200 mb-2">Your Pending Ads</h3>
            <p className="text-4xl font-black text-yellow-400">{pendingAds}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-green-500/20 transition-colors" />
            <h3 className="text-lg font-medium text-primary-200 mb-2">Your Approved Ads</h3>
            <p className="text-4xl font-black text-green-400">{approvedAds}</p>
          </div>
        </div>

        {showForm && (
          <div className="mb-12">
            <AdForm onSubmit={editingAd ? handleUpdateAd : handleCreateAd} onClose={() => setShowForm(false)} initialData={editingAd || undefined} />
          </div>
        )}

        {/* Tabs for Buyer/Seller Separation */}
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="w-full md:w-64 space-y-4">
            <button
              onClick={() => setActiveTab('my-ads')}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${activeTab === 'my-ads' ? 'bg-primary-500 text-white shadow-xl shadow-primary-500/20' : 'bg-white/5 text-primary-200 hover:bg-white/10'}`}
            >
              <MegaphoneIcon className="w-5 h-5" />
              Seller Panel
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${activeTab === 'favorites' ? 'bg-primary-500 text-white shadow-xl shadow-primary-500/20' : 'bg-white/5 text-primary-200 hover:bg-white/10'}`}
            >
              <HeartIcon className="w-5 h-5" />
              Buyer Panel
            </button>
            
            {userProfile?.role === 'admin' && (
              <Link
                href="/admin"
                className="w-full flex items-center gap-3 px-6 py-4 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all font-bold border border-red-500/20"
              >
                <ShieldCheckIcon className="w-5 h-5" />
                Admin Panel
              </Link>
            )}
          </div>

          <div className="flex-1 w-full">
            {activeTab === 'my-ads' ? (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-bold text-white">Your Listings</h2>
                  <span className="bg-white/5 px-4 py-1 rounded-full text-sm text-primary-300 border border-white/10">
                    {userAds.length} Ads Total
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                  {userAds.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/20">
                      <p className="text-xl text-primary-200 mb-4">You haven't posted any ads yet.</p>
                      <button onClick={() => setShowForm(true)} className="text-secondary-400 hover:underline">Post your first ad</button>
                    </div>
                  ) : (
                    userAds.map((ad) => (
                      <div key={ad.id} className="relative group">
                        <AdCard ad={ad} currentUser={user} />
                        <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                          <button
                            onClick={() => {
                              setEditingAd(ad)
                              setShowForm(true)
                            }}
                            className="bg-white/90 backdrop-blur-md p-2 rounded-xl text-primary-900 hover:bg-white transition-all shadow-xl"
                          >
                            <PencilSquareIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteAd(ad.id)}
                            className="bg-red-500 p-2 rounded-xl text-white hover:bg-red-600 transition-all shadow-xl"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                        {ad.status === 'pending' && (
                          <div className="absolute top-4 left-4 bg-yellow-500/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg z-20">
                            Pending Approval
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-bold text-white">Saved Favorites</h2>
                  <span className="bg-white/5 px-4 py-1 rounded-full text-sm text-primary-300 border border-white/10">
                    {favoriteAds.length} Items
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                  {favoriteAds.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/20">
                      <p className="text-xl text-primary-200">You haven't favorited any ads yet.</p>
                      <button onClick={() => router.push('/marketplace')} className="text-secondary-400 hover:underline mt-2">Explore Marketplace</button>
                    </div>
                  ) : (
                    favoriteAds.map((ad) => (
                      <AdCard key={ad.id} ad={ad} currentUser={user} />
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
