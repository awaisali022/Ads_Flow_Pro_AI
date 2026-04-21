'use client'

import { useEffect } from 'react'
import { useAdsStore } from '@/stores/adsStore'
import { AdCard } from '@/components/AdCard'
import { LoadingGrid } from '@/components/Loading'

export default function Marketplace() {
  const { ads, loading, fetchAds } = useAdsStore()

  useEffect(() => {
    fetchAds()
  }, [fetchAds])

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-white mb-8">Marketplace</h1>
        <LoadingGrid />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-white mb-8">Marketplace</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ads.map((ad) => (
            <AdCard key={ad.id} ad={ad} />
          ))}
        </div>
      </div>
    </div>
  )
}