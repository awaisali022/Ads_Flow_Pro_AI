import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Ad } from '@/types'
import { MapPinIcon, TagIcon, ClockIcon, HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { useAdsStore } from '@/stores/adsStore'
import { useEffect } from 'react'

interface AdCardProps {
  ad: Ad
  currentUser?: any
  showActions?: boolean
  onEdit?: () => void
  onDelete?: () => void
}

export function AdCard({ ad, currentUser, showActions = false, onEdit, onDelete }: AdCardProps) {
  const { favorites, toggleFavorite, fetchFavorites } = useAdsStore()
  const isFavorite = favorites.includes(ad.id)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'published':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await toggleFavorite(ad.id)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <motion.div
      className="glass-card group cursor-pointer overflow-hidden relative"
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Favorite Button */}
      {currentUser && (
        <button
          onClick={handleToggleFavorite}
          className="absolute top-4 left-4 z-10 p-2 rounded-full bg-black/20 backdrop-blur-md border border-white/10 hover:bg-black/40 transition-colors"
        >
          {isFavorite ? (
            <HeartIconSolid className="w-5 h-5 text-red-500" />
          ) : (
            <HeartIcon className="w-5 h-5 text-white" />
          )}
        </button>
      )}

      {/* Image Container */}
      <div className="relative overflow-hidden">
        <div className="aspect-video relative">
          <Image
            src={ad.image}
            alt={ad.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Status Badge */}
          <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-sm ${getStatusColor(ad.status)}`}>
            {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-white line-clamp-2 group-hover:text-blue-300 transition-colors">
            {ad.title}
          </h3>
          <div className="text-right ml-4">
            <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">${ad.price}</p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-300">
            <TagIcon className="w-4 h-4 mr-2 text-blue-400" />
            <span className="capitalize">{ad.category}</span>
          </div>

          <div className="flex items-center text-sm text-gray-300">
            <MapPinIcon className="w-4 h-4 mr-2 text-green-400" />
            <span>{ad.city}</span>
          </div>

          <div className="flex items-center text-sm text-gray-400">
            <ClockIcon className="w-4 h-4 mr-2" />
            <span>{new Date(ad.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <p className="text-gray-300 text-sm line-clamp-3 mb-4">
          {ad.description}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-between mt-auto">
          <Link
            href={`/ad/${ad.id}`}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm transition-all border border-white/10"
          >
            Details
          </Link>

          {!showActions && currentUser && currentUser.id === ad.user_id && (
            <Link
              href="/dashboard"
              className="bg-primary-500/20 hover:bg-primary-500/30 text-primary-400 px-4 py-2 rounded-xl text-sm border border-primary-500/30 transition-all"
            >
              Manage
            </Link>
          )}

          {!showActions && currentUser && currentUser.id !== ad.user_id && (
            <Link
              href={`/payment/${ad.id}`}
              className="bg-secondary-500 hover:bg-secondary-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all"
            >
              Buy Now
            </Link>
          )}

          {!showActions && !currentUser && (
            <Link
              href="/auth/login"
              className="bg-white/5 hover:bg-white/10 text-white/70 px-4 py-2 rounded-xl text-sm transition-all border border-white/10"
            >
              Login to Buy
            </Link>
          )}

          {showActions && (
            <div className="flex space-x-2">
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    onEdit()
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-xl text-sm border border-white/10 transition-all"
                >
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    onDelete()
                  }}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 px-3 py-2 rounded-xl text-sm transition-all"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}