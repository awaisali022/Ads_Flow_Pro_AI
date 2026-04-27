import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { adId } = await request.json()

    if (!adId) {
      return NextResponse.json({ error: 'Ad ID is required' }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

    // Bypass RLS using the service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

    // Option 1: Delete the ad
    // const { error } = await supabaseAdmin.from('ads').delete().eq('id', adId)
    
    // Option 2: Mark it as rejected (so it doesn't show in marketplace but admin can see)
    // We'll delete it to keep it clean.
    const { error } = await supabaseAdmin.from('ads').delete().eq('id', adId)

    if (error) {
      console.error('Error deleting ad:', error)
      return NextResponse.json({ error: 'Failed to process checkout' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
