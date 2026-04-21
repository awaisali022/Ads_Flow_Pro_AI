// seed.js - Run this to add sample data to Supabase
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY // You need to add this to .env.local

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const sampleAds = [
  {
    title: "iPhone 13 Pro Max",
    category: "Electronics",
    city: "Lahore",
    price: 850,
    description: "Slightly used iPhone 13 Pro Max in excellent condition. Comes with original box and accessories.",
    image: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5",
    status: "approved"
  },
  {
    title: "MacBook Pro M2",
    category: "Electronics",
    city: "Karachi",
    price: 1200,
    description: "Brand new MacBook Pro with M2 chip. Perfect for developers and creative professionals.",
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef",
    status: "approved"
  },
  {
    title: "Honda Civic 2020",
    category: "Vehicles",
    city: "Islamabad",
    price: 15000,
    description: "Well maintained Honda Civic 2020 with low mileage. Single owner, no accidents.",
    image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6",
    status: "pending"
  },
  {
    title: "Samsung 55\" 4K TV",
    category: "Electronics",
    city: "Faisalabad",
    price: 600,
    description: "Samsung QLED 4K Smart TV with excellent picture quality and built-in streaming apps.",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1",
    status: "approved"
  },
  {
    title: "Toyota Corolla 2019",
    category: "Vehicles",
    city: "Rawalpindi",
    price: 12000,
    description: "Reliable Toyota Corolla 2019 with automatic transmission and fuel efficient engine.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64",
    status: "approved"
  },
  {
    title: "Gaming PC Setup",
    category: "Electronics",
    city: "Lahore",
    price: 800,
    description: "Complete gaming setup with RTX 3060, i7 processor, 16GB RAM, and RGB peripherals.",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704",
    status: "pending"
  },
  {
    title: "iPad Air 5th Gen",
    category: "Electronics",
    city: "Karachi",
    price: 450,
    description: "Apple iPad Air with M1 chip, perfect for students and professionals.",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0",
    status: "approved"
  },
  {
    title: "Honda Motorcycle CBR",
    category: "Vehicles",
    city: "Multan",
    price: 3500,
    description: "Honda CBR 150R sports bike in great condition with low mileage.",
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc",
    status: "approved"
  },
  {
    title: "Canon DSLR Camera",
    category: "Electronics",
    city: "Islamabad",
    price: 550,
    description: "Canon EOS Rebel T7i DSLR camera with multiple lenses and accessories.",
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd",
    status: "pending"
  },
  {
    title: "Suzuki Alto 2018",
    category: "Vehicles",
    city: "Peshawar",
    price: 8000,
    description: "Economical Suzuki Alto 2018, perfect for city driving with excellent fuel economy.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64",
    status: "approved"
  }
]

async function seedData() {
  console.log('🌱 Starting to seed database...')
  
  // Test accounts to create
  const testAccounts = [
    { email: 'test@example.com', password: 'password123', role: 'client', name: 'Test Client' },
    { email: 'moderator@example.com', password: 'moderator123', role: 'moderator', name: 'Test Moderator' },
    { email: 'admin@example.com', password: 'admin123', role: 'admin', name: 'Test Admin' }
  ]

  let clientUserId = null

  // Create test users
  for (const account of testAccounts) {
    console.log(`📧 Creating ${account.role} account: ${account.email}`)
    
    const { data: user, error: userError } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      user_metadata: { name: account.name }
    })

    if (userError) {
      console.error(`❌ Error creating ${account.role} user:`, userError.message)
      continue
    }

    // Insert user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: user.user.id,
        name: account.name,
        email: account.email,
        role: account.role
      })

    if (profileError) {
      console.error(`❌ Error creating ${account.role} profile:`, profileError)
      continue
    }

    console.log(`✅ ${account.role.toUpperCase()} account created successfully`)
    
    // Store client user ID for ads
    if (account.role === 'client') {
      clientUserId = user.user.id
    }
  }

  // Insert ads for client user
  if (clientUserId) {
    console.log('📦 Seeding sample ads...')
    for (const ad of sampleAds) {
      const { error } = await supabase
        .from('ads')
        .insert({
          ...ad,
          user_id: clientUserId
        })
      if (error) {
        console.error('❌ Error inserting ad:', error)
      }
    }
    console.log('✅ 10 sample ads created')
  }

  console.log('🎉 Sample data seeded successfully!')
  console.log('\n📋 Test Accounts:')
  console.log('   Client:     test@example.com / password123')
  console.log('   Moderator:  moderator@example.com / moderator123')
  console.log('   Admin:      admin@example.com / admin123')
}

seedData()