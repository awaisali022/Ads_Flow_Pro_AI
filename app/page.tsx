'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] flex items-center justify-center overflow-hidden relative">
      {/* Background Blobs for Premium Visuals */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-primary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-96 h-96 bg-secondary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.h1
            className="text-7xl md:text-9xl font-black text-white mb-8 tracking-tighter"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            AdFlow <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Pro</span>
          </motion.h1>
          <motion.p
            className="text-xl md:text-3xl text-primary-100/80 mb-12 max-w-3xl mx-auto leading-relaxed font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            The world's most advanced AI-powered ads marketplace. Discover products that matter to you.
          </motion.p>
          <motion.div
            className="flex flex-col md:flex-row items-center justify-center gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <Link
              href="/marketplace"
              className="group relative px-12 py-5 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl font-bold text-xl transition-all transform hover:scale-105 hover:shadow-[0_0_50px_rgba(37,99,235,0.4)] flex items-center gap-3"
            >
              Browse Ads
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6 group-hover:translate-x-2 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <Link
              href="/auth/register"
              className="px-12 py-5 bg-white/5 hover:bg-white/10 text-white border border-white/20 backdrop-blur-xl rounded-2xl font-bold text-xl transition-all transform hover:scale-105"
            >
              Get Started
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}