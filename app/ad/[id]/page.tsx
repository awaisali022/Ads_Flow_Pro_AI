'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { Ad } from '@/types'
import { motion } from 'framer-motion'
import { MapPinIcon, TagIcon, ClockIcon, PhoneIcon, EnvelopeIcon, ShareIcon, HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { useAdsStore } from '@/stores/adsStore'

export default function AdDetail() {
  const { id } = useParams()
  const router = useRouter()
  const [ad, setAd] = useState<Ad | null>(null)
  const [seller, setSeller] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { favorites, toggleFavorite } = useAdsStore()
  const isFavorite = favorites.includes(id as string)

  useEffect(() => {
    const fetchAdData = async () => {
      const { data: adData, error: adError } = await supabase
        .from('ads')
        .select('*')
        .eq('id', id)
        .single()
      
      if (adError) {
        console.error(adError)
        setLoading(false)
        return
      }
      
      setAd(adData)

      // Fetch seller info
      const { data: userData } = await supabase
        .from('users')
        .select('name, email')
        .eq('id', adData.user_id)
        .single()
      
      setSeller(userData)
      setLoading(false)
    }
    
    fetchAdData()
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-primary-900 flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!ad) return (
    <div className="min-h-screen bg-primary-900 flex flex-col items-center justify-center text-white">
      <h2 className="text-3xl font-bold mb-4">Ad Not Found</h2>
      <button onClick={() => router.push('/marketplace')} className="text-primary-400 hover:underline">Return to Marketplace</button>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 pb-20">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Left Column: Image and Description */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative h-[500px] w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
              >
                <Image
                  src={ad.image}
                  alt={ad.title}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute top-6 right-6 flex space-x-3">
                  <button 
                    onClick={() => toggleFavorite(ad.id)}
                    className="p-3 bg-black/40 backdrop-blur-md rounded-2xl border border-white/20 text-white hover:bg-black/60 transition-all"
                  >
                    {isFavorite ? <HeartIconSolid className="w-6 h-6 text-red-500" /> : <HeartIcon className="w-6 h-6" />}
                  </button>
                  <button className="p-3 bg-black/40 backdrop-blur-md rounded-2xl border border-white/20 text-white hover:bg-black/60 transition-all">
                    <ShareIcon className="w-6 h-6" />
                  </button>
                </div>
              </motion.div>

              <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                <h2 className="text-2xl font-bold text-white mb-6">Description</h2>
                <p className="text-primary-100 text-lg leading-relaxed whitespace-pre-wrap">
                  {ad.description}
                </p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 border-t border-white/10 pt-8">
                  <div className="flex flex-col">
                    <span className="text-primary-400 text-sm mb-1 uppercase tracking-wider font-bold">Category</span>
                    <span className="text-white font-medium">{ad.category}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-primary-400 text-sm mb-1 uppercase tracking-wider font-bold">City</span>
                    <span className="text-white font-medium">{ad.city}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-primary-400 text-sm mb-1 uppercase tracking-wider font-bold">Price</span>
                    <span className="text-white font-medium">${ad.price}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-primary-400 text-sm mb-1 uppercase tracking-wider font-bold">Posted</span>
                    <span className="text-white font-medium">{new Date(ad.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Actions and Seller */}
            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl"
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-black text-white mb-2">{ad.title}</h1>
                  <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">
                    ${ad.price}
                  </p>
                </div>

                <div className="space-y-4">
                  <button 
                    onClick={() => window.open(`mailto:${seller?.email}?subject=Inquiry about ${ad.title}`)}
                    className="w-full bg-primary-500 hover:bg-primary-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 transition-all transform hover:scale-105 shadow-lg shadow-primary-500/25"
                  >
                    <EnvelopeIcon className="w-6 h-6" />
                    <span>Contact Seller</span>
                  </button>
                  <button 
                    onClick={() => router.push(`/payment/${ad.id}`)}
                    className="w-full bg-secondary-500 hover:bg-secondary-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 transition-all transform hover:scale-105 shadow-lg shadow-secondary-500/25"
                  >
                    <span>Buy This Item</span>
                  </button>
                </div>
              </motion.div>

              <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6">Seller Information</h3>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center text-2xl font-bold text-white">
                    {seller?.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">{seller?.name}</p>
                    <p className="text-primary-300 text-sm">Member since 2024</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center text-primary-200">
                    <MapPinIcon className="w-5 h-5 mr-3 text-green-400" />
                    <span>{ad.city}, Pakistan</span>
                  </div>
                  <div className="flex items-center text-primary-200">
                    <PhoneIcon className="w-5 h-5 mr-3 text-blue-400" />
                    <span>Verified Seller</span>
                  </div>
                </div>
              </div>

              {/* Safety Tips */}
              <div className="bg-yellow-500/10 rounded-3xl p-6 border border-yellow-500/20">
                <h4 className="text-yellow-400 font-bold mb-3 flex items-center">
                  <ClockIcon className="w-5 h-5 mr-2" />
                  Safety Tips
                </h4>
                <ul className="text-primary-200 text-sm space-y-2 list-disc list-inside">
                  <li>Meet the seller in a public place</li>
                  <li>Check the item before paying</li>
                  <li>Avoid paying in advance</li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}