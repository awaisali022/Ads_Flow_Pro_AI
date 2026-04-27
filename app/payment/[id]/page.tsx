'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/components/Toast'
import { Ad } from '@/types'
import Image from 'next/image'
import { CreditCardIcon, ShieldCheckIcon, LockClosedIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

export default function PaymentPage({ params }: { params: { id: string } }) {
  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvc: '',
    focus: ''
  })

  const router = useRouter()
  const { addToast } = useToastStore()

  useEffect(() => {
    const fetchAdDetails = async () => {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error || !data) {
        addToast('Ad not found', 'error')
        router.push('/marketplace')
        return
      }
      setAd(data)
      setLoading(false)
    }

    fetchAdDetails()
  }, [params.id, router, addToast])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setCardData(prev => ({ ...prev, [name]: value }))
  }

  const formatCardNumber = (value: string) => {
    return value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim().substring(0, 19)
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)

    // Simulate high-end processing delay
    await new Promise((resolve) => setTimeout(resolve, 3000))

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: ad!.id })
      })

      if (!res.ok) throw new Error('Payment failed')

      setPaymentSuccess(true)
      addToast('Transaction authorized successfully!', 'success')
      
      setTimeout(() => {
        router.push('/marketplace')
      }, 2500)
    } catch (error) {
      addToast('Transaction declined. Please check your card details.', 'error')
      setProcessing(false)
    }
  }

  if (loading || !ad) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-white font-medium">Securing checkout session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Checkout</h1>
            <p className="text-slate-400 flex items-center gap-2">
              <LockClosedIcon className="w-4 h-4" />
              Secure encrypted transaction
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium">
            <div className="flex items-center gap-2 text-blue-400">
              <span className="w-6 h-6 rounded-full border border-blue-400 flex items-center justify-center text-xs">1</span>
              Details
            </div>
            <div className="w-8 h-[1px] bg-slate-700"></div>
            <div className="flex items-center gap-2 text-white">
              <span className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs text-white">2</span>
              Payment
            </div>
            <div className="w-8 h-[1px] bg-slate-700"></div>
            <div className="flex items-center gap-2 text-slate-500">
              <span className="w-6 h-6 rounded-full border border-slate-700 flex items-center justify-center text-xs">3</span>
              Complete
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content - Left */}
          <div className="lg:col-span-7 space-y-8">
            {/* Visual Card Preview */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative w-full max-w-md mx-auto aspect-[1.586/1] rounded-2xl p-8 overflow-hidden shadow-2xl group"
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
              }}
            >
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
              <div className="relative h-full flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-10 bg-gradient-to-br from-yellow-200 to-yellow-500 rounded-md shadow-inner"></div>
                  <div className="text-2xl italic font-black opacity-60">VISA</div>
                </div>
                
                <div className="space-y-6">
                  <div className="text-2xl tracking-[0.2em] font-mono shadow-sm">
                    {cardData.number || '•••• •••• •••• ••••'}
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase tracking-widest opacity-60">Card Holder</div>
                      <div className="text-sm font-medium tracking-wide truncate max-w-[180px]">
                        {cardData.name || 'YOUR NAME'}
                      </div>
                    </div>
                    <div className="space-y-1 text-right">
                      <div className="text-[10px] uppercase tracking-widest opacity-60">Expires</div>
                      <div className="text-sm font-medium tracking-wide">
                        {cardData.expiry || 'MM/YY'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Payment Form */}
            <form onSubmit={handlePayment} className="space-y-6 bg-slate-800/40 p-8 rounded-2xl border border-slate-700">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Cardholder Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={cardData.name}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Card Number</label>
                    <input
                      type="text"
                      name="number"
                      required
                      value={formatCardNumber(cardData.number)}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono"
                      placeholder="0000 0000 0000 0000"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Expiration Date</label>
                      <input
                        type="text"
                        name="expiry"
                        required
                        value={cardData.expiry}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="MM / YY"
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">CVC</label>
                      <input
                        type="text"
                        name="cvc"
                        required
                        value={cardData.cvc}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="•••"
                        maxLength={3}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing || paymentSuccess}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform active:scale-[0.98] flex justify-center items-center gap-3 ${
                  paymentSuccess 
                  ? 'bg-green-500' 
                  : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/20'
                }`}
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Authorizing...
                  </>
                ) : paymentSuccess ? (
                  <>
                    <CheckCircleIcon className="w-6 h-6" />
                    Success!
                  </>
                ) : (
                  `Pay Now $${ad.price}`
                )}
              </button>

              <div className="flex items-center justify-center gap-6 opacity-40">
                <div className="text-xs grayscale hover:grayscale-0 transition-all cursor-default">VISA</div>
                <div className="text-xs grayscale hover:grayscale-0 transition-all cursor-default">MasterCard</div>
                <div className="text-xs grayscale hover:grayscale-0 transition-all cursor-default">AMEX</div>
              </div>
            </form>
          </div>

          {/* Sidebar - Right */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden">
              <div className="p-6 border-b border-slate-700">
                <h2 className="text-xl font-bold">Order Summary</h2>
              </div>
              <div className="p-6 space-y-6">
                <div className="flex gap-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-slate-900">
                    <Image src={ad.image} alt={ad.title} fill className="object-cover" />
                  </div>
                  <div className="flex flex-col justify-center">
                    <h3 className="font-bold line-clamp-1">{ad.title}</h3>
                    <p className="text-sm text-slate-400 capitalize">{ad.category} • {ad.city}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-6 border-t border-slate-700/50">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-white font-medium">${ad.price}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Processing Fee</span>
                    <span className="text-white font-medium">$0.00</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Tax</span>
                    <span className="text-white font-medium">$0.00</span>
                  </div>
                  <div className="flex justify-between text-xl font-black pt-4 border-t border-slate-700 text-blue-400">
                    <span>Total Due</span>
                    <span>${ad.price}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
              <div className="flex gap-4">
                <ShieldCheckIcon className="w-10 h-10 text-blue-400 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-blue-400 mb-1">Purchase Protection</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Your purchase is protected by AdFlow Pro. If the item is not as described, you're covered.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Overlay Animation */}
      <AnimatePresence>
        {paymentSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0f172a]/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-800 border border-slate-700 p-12 rounded-3xl text-center max-w-sm shadow-2xl"
            >
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/20">
                <CheckCircleIcon className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-2">Order Confirmed!</h2>
              <p className="text-slate-400 mb-8">Your transaction was successful. Redirecting you to the marketplace...</p>
              <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2.5 }}
                  className="bg-green-500 h-full"
                ></motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
