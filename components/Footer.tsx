import Link from 'next/link'
import { MegaphoneIcon } from '@heroicons/react/24/outline'

export function Footer() {
  return (
    <footer className="bg-primary-950 border-t border-white/10 py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center space-x-2 text-2xl font-black text-white mb-6">
              <MegaphoneIcon className="w-8 h-8 text-primary-500" />
              <span>AdFlow <span className="text-primary-500">Pro</span></span>
            </Link>
            <p className="text-primary-300 text-lg max-w-md leading-relaxed">
              The world's most advanced AI-powered global ads marketplace. 
              Buy, sell, and discover amazing products with ease.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider">Marketplace</h4>
            <ul className="space-y-4">
              <li><Link href="/marketplace" className="text-primary-400 hover:text-white transition-colors">All Ads</Link></li>
              <li><Link href="/marketplace?cat=Electronics" className="text-primary-400 hover:text-white transition-colors">Electronics</Link></li>
              <li><Link href="/marketplace?cat=Vehicles" className="text-primary-400 hover:text-white transition-colors">Vehicles</Link></li>
              <li><Link href="/marketplace?cat=Real%20Estate" className="text-primary-400 hover:text-white transition-colors">Real Estate</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider">Company</h4>
            <ul className="space-y-4">
              <li><Link href="/about" className="text-primary-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="text-primary-400 hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/privacy" className="text-primary-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-primary-400 hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-500 text-sm font-medium">
            © 2024 AdFlow Pro. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a href="#" className="text-primary-400 hover:text-white transition-colors">Twitter</a>
            <a href="#" className="text-primary-400 hover:text-white transition-colors">Facebook</a>
            <a href="#" className="text-primary-400 hover:text-white transition-colors">Instagram</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
