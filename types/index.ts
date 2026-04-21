export type User = {
  id: string
  name: string
  email: string
  role: 'client' | 'moderator' | 'admin'
  created_at: string
}

export type Ad = {
  id: string
  title: string
  category: string
  city: string
  price: number
  description: string
  image: string
  status: 'pending' | 'approved' | 'rejected' | 'published'
  user_id: string
  created_at: string
  updated_at: string
}