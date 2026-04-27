import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { Ad } from '@/types'

interface AdsState {
  ads: Ad[]
  favorites: string[]
  totalAdsCount: number
  totalUsersCount: number
  loading: boolean
  fetchAds: (userId?: string, isAdmin?: boolean) => Promise<void>
  fetchFavorites: () => Promise<void>
  toggleFavorite: (adId: string) => Promise<void>
  subscribeToAds: (userId?: string, isAdmin?: boolean) => () => void
  createAd: (ad: Omit<Ad, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => Promise<void>
  updateAd: (id: string, updates: Partial<Ad>) => Promise<void>
  deleteAd: (id: string) => Promise<void>
  approveAd: (id: string) => Promise<void>
  rejectAd: (id: string) => Promise<void>
  generateAd: (category: string, city: string) => Promise<{ title: string; description: string }>
}

export const useAdsStore = create<AdsState>((set, get) => ({
  ads: [],
  favorites: [],
  totalAdsCount: 0,
  totalUsersCount: 0,
  loading: false,

  fetchAds: async (userId, isAdmin) => {
    set({ loading: true })
    let query = supabase.from('ads').select('*')

    if (isAdmin) {
      // Admin sees all ads
    } else if (userId) {
      // User sees own ads + public approved/published
      query = query.or(`user_id.eq.${userId},status.in.(approved,published)`)
    } else {
      // Public sees only approved/published
      query = query.in('status', ['approved', 'published'])
    }

    const { data, error } = await query
    if (error) throw error

    // Fetch total ads count
    const { count: adsCount } = await supabase
      .from('ads')
      .select('*', { count: 'exact', head: true })
    
    // Fetch total users count (only if admin)
    let usersCount = 0
    if (isAdmin) {
      const { count } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
      usersCount = count || 0
    }

    set({ 
      ads: data || [], 
      totalAdsCount: adsCount || 0,
      totalUsersCount: usersCount,
      loading: false 
    })
  },

  fetchFavorites: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('favorites')
      .select('ad_id')
      .eq('user_id', user.id)

    if (error) {
      console.error('Error fetching favorites:', error)
      return
    }

    set({ favorites: data.map(f => f.ad_id) })
  },

  toggleFavorite: async (adId) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Must be logged in to favorite ads')

    const isFavorite = get().favorites.includes(adId)

    if (isFavorite) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('ad_id', adId)
      if (error) throw error
      set(state => ({ favorites: state.favorites.filter(id => id !== adId) }))
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert({ user_id: user.id, ad_id: adId })
      if (error) throw error
      set(state => ({ favorites: [...state.favorites, adId] }))
    }
  },

  createAd: async (ad) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const { data, error } = await supabase
      .from('ads')
      .insert({ ...ad, user_id: user.id, status: 'pending' })
      .select()
    if (error) throw error
    set((state) => ({ ads: [...state.ads, data[0]] }))
  },

  updateAd: async (id, updates) => {
    const { data, error } = await supabase
      .from('ads')
      .update({ ...updates, status: 'pending' })
      .eq('id', id)
      .select()
    if (error) throw error
    set((state) => ({
      ads: state.ads.map((ad) => (ad.id === id ? data[0] : ad)),
    }))
  },

  deleteAd: async (id) => {
    const { error } = await supabase.from('ads').delete().eq('id', id)
    if (error) throw error
    set((state) => ({ ads: state.ads.filter((ad) => ad.id !== id) }))
  },

  approveAd: async (id) => {
    const { data, error } = await supabase
      .from('ads')
      .update({ status: 'approved' })
      .eq('id', id)
      .select()
    if (error) throw error
    set((state) => ({
      ads: state.ads.map((ad) => (ad.id === id ? data[0] : ad)),
    }))
  },

  rejectAd: async (id) => {
    const { data, error } = await supabase
      .from('ads')
      .update({ status: 'rejected' })
      .eq('id', id)
      .select()
    if (error) throw error
    set((state) => ({
      ads: state.ads.map((ad) => (ad.id === id ? data[0] : ad)),
    }))
  },

  generateAd: async (category: string, city: string) => {
    // Simulate AI generation delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    const templates = {
      Electronics: {
        titles: [
          `Premium ${category} Available in ${city}`,
          `Brand New ${category} - Best Price in ${city}`,
          `High-Quality ${category} for Sale in ${city}`,
          `Latest ${category} Model Available Now`
        ],
        descriptions: [
          `Excellent condition ${category} available for immediate sale in ${city}. Perfect for tech enthusiasts and professionals. Comes with all original accessories and warranty.`,
          `Looking for a reliable ${category}? This premium model is now available in ${city} at an unbeatable price. Features the latest technology and superior performance.`,
          `Discover this amazing ${category} in ${city}. Whether you're a student, professional, or casual user, this device offers everything you need for modern computing.`
        ]
      },
      Vehicles: {
        titles: [
          `Well-Maintained ${category} in ${city}`,
          `${category} for Sale - Excellent Condition`,
          `Reliable ${category} Available in ${city}`,
          `Low Mileage ${category} - Must See!`
        ],
        descriptions: [
          `This ${category} is in excellent condition with low mileage and all service records available. Located in ${city}, it's perfect for daily commuting or family use.`,
          `Looking for a dependable ${category}? This model offers great fuel efficiency and comfort. Available for viewing in ${city} with all paperwork in order.`,
          `Premium ${category} available in ${city}. Features modern amenities, safety features, and reliable performance. Perfect for your transportation needs.`
        ]
      }
    }

    const categoryTemplates = templates[category as keyof typeof templates] || templates.Electronics
    const randomTitle = categoryTemplates.titles[Math.floor(Math.random() * categoryTemplates.titles.length)]
    const randomDescription = categoryTemplates.descriptions[Math.floor(Math.random() * categoryTemplates.descriptions.length)]

    return {
      title: randomTitle,
      description: randomDescription
    }
  },

  subscribeToAds: (userId, isAdmin) => {
    const channelId = `ads_changes_${Math.random().toString(36).substring(7)}`
    const channel = supabase
      .channel(channelId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ads' }, (payload) => {
        console.log('Change received!', payload)
        // Refetch ads on any change
        get().fetchAds(userId, isAdmin)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}))