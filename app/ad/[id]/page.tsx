'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { Ad } from '@/types'

export default function AdDetail() {
  const { id } = useParams()
  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAd = async () => {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .eq('id', id)
        .single()
      if (error) console.error(error)
      else setAd(data)
      setLoading(false)
    }
    fetchAd()
  }, [id])

  if (loading) return <div>Loading...</div>
  if (!ad) return <div>Ad not found</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto bg-white/10 backdrop-blur-sm rounded-lg p-8">
          <Image
            src={ad.image}
            alt={ad.title}
            width={800}
            height={400}
            className="w-full h-96 object-cover rounded-lg mb-6"
          />
          <h1 className="text-4xl font-bold text-white mb-4">{ad.title}</h1>
          <p className="text-primary-200 mb-2">{ad.category} • {ad.city}</p>
          <p className="text-3xl font-bold text-secondary-400 mb-6">${ad.price}</p>
          <p className="text-white text-lg">{ad.description}</p>
        </div>
      </div>
    </div>
  )
}