'use client'

import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { useAdsStore } from '@/stores/adsStore'
import { AdCard } from '@/components/AdCard'
import { LoadingGrid } from '@/components/Loading'

export default function Marketplace() {
  const { ads, loading, fetchAds } = useAdsStore()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [cityFilter, setCityFilter] = useState('All')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)
    }
    getUser()
    fetchAds()
  }, [fetchAds])

  const filteredAds = useMemo(() => {
    return ads.filter(ad => {
      const matchesSearch = ad.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           ad.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = categoryFilter === 'All' || ad.category === categoryFilter
      const matchesCity = cityFilter === 'All' || ad.city === cityFilter
      return matchesSearch && matchesCategory && matchesCity
    })
  }, [ads, searchTerm, categoryFilter, cityFilter])

  const categories = ['All', ...Array.from(new Set(ads.map(ad => ad.category)))]
  const cities = ['All', ...Array.from(new Set(ads.map(ad => ad.city)))]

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
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">
            Marketplace
          </h1>
          
          <div className="w-full md:w-auto flex flex-col md:flex-row gap-4 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-2xl">
            <input
              type="text"
              placeholder="Search ads..."
              className="bg-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 border border-white/10 placeholder-white/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="bg-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 border border-white/10 cursor-pointer"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map(cat => <option key={cat} value={cat} className="bg-primary-900">{cat}</option>)}
            </select>
            <select
              className="bg-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 border border-white/10 cursor-pointer"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
            >
              {cities.map(city => <option key={city} value={city} className="bg-primary-900">{city}</option>)}
            </select>
          </div>
        </div>

        {filteredAds.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
            <p className="text-2xl text-primary-200">No ads found matching your criteria.</p>
            <button 
              onClick={() => {setSearchTerm(''); setCategoryFilter('All'); setCityFilter('All');}}
              className="mt-4 text-secondary-400 hover:text-secondary-300 underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAds.map((ad) => (
              <div key={ad.id} className="transform hover:scale-[1.02] transition-transform duration-300">
                <AdCard ad={ad} currentUser={currentUser} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}