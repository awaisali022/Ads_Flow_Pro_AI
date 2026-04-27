import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { ToastContainer } from '@/components/Toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AdFlow Pro',
  description: 'AI-powered global ads marketplace',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-primary-950 text-white`}>
        <Navigation />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
        <ToastContainer />
      </body>
    </html>
  )
}