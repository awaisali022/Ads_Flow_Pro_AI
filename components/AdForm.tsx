'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Ad } from '@/types'
import { SparklesIcon, PhotoIcon } from '@heroicons/react/24/outline'
import { useAdsStore } from '@/stores/adsStore'

interface AdFormProps {
  onSubmit: (data: Omit<Ad, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => void
  onClose: () => void
  initialData?: Ad
  isGenerating?: boolean
}

const categories = [
  'Electronics',
  'Vehicles',
  'Real Estate',
  'Fashion',
  'Home & Garden',
  'Sports',
  'Books',
  'Music',
  'Art',
  'Other'
]

const cities = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala'
]

export function AdForm({ onSubmit, onClose, initialData, isGenerating = false }: AdFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    city: '',
    price: '',
    description: '',
    image: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { generateAd } = useAdsStore()

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        category: initialData.category,
        city: initialData.city,
        price: initialData.price.toString(),
        description: initialData.description,
        image: initialData.image
      })
    }
  }, [initialData])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = 'Title is required'
    if (!formData.category) newErrors.category = 'Category is required'
    if (!formData.city) newErrors.city = 'City is required'
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    if (!formData.image.trim()) newErrors.image = 'Image URL is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      await onSubmit({
        title: formData.title.trim(),
        category: formData.category,
        city: formData.city,
        price: parseFloat(formData.price),
        description: formData.description.trim(),
        image: formData.image.trim(),
        status: initialData?.status || 'pending'
      })
    } catch (error: any) {
      console.error('Form submission error:', error)
      throw error // Pass the error up to the parent
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGenerateAI = async () => {
    if (!formData.category) {
      setErrors({ category: 'Please select a category first' })
      return
    }

    try {
      const generatedAd = await generateAd(formData.category, formData.city)
      setFormData(prev => ({
        ...prev,
        title: generatedAd.title,
        description: generatedAd.description
      }))
    } catch (error) {
      console.error('AI generation error:', error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* AI Generate Button */}
      <div className="flex justify-end">
        <motion.button
          type="button"
          onClick={handleGenerateAI}
          disabled={isGenerating}
          className="btn-secondary flex items-center space-x-2"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <SparklesIcon className="w-5 h-5 text-blue-400" />
          <span>{isGenerating ? 'Generating...' : 'Generate with AI'}</span>
        </motion.button>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          className={`form-input ${errors.title ? 'border-red-500' : ''}`}
          placeholder="Enter ad title"
        />
        {errors.title && (
          <p className="text-red-400 text-sm mt-1">{errors.title}</p>
        )}
      </div>

      {/* Category and City */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Category *
          </label>
          <select
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className={`form-input ${errors.category ? 'border-red-500' : ''}`}
          >
            <option value="">Select category</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-400 text-sm mt-1">{errors.category}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-2">
            City *
          </label>
          <select
            value={formData.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
            className={`form-input ${errors.city ? 'border-red-500' : ''}`}
          >
            <option value="">Select city</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          {errors.city && (
            <p className="text-red-400 text-sm mt-1">{errors.city}</p>
          )}
        </div>
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Price (USD) *
        </label>
        <input
          type="number"
          value={formData.price}
          onChange={(e) => handleInputChange('price', e.target.value)}
          className={`form-input ${errors.price ? 'border-red-500' : ''}`}
          placeholder="0.00"
          min="0"
          step="0.01"
        />
        {errors.price && (
          <p className="text-red-400 text-sm mt-1">{errors.price}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Description *
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          className={`form-input min-h-[100px] resize-none ${errors.description ? 'border-red-500' : ''}`}
          placeholder="Describe your product or service"
          rows={4}
        />
        {errors.description && (
          <p className="text-red-400 text-sm mt-1">{errors.description}</p>
        )}
      </div>

      {/* Image URL */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Image URL *
        </label>
        <div className="relative">
          <input
            type="url"
            value={formData.image}
            onChange={(e) => handleInputChange('image', e.target.value)}
            className={`form-input pl-10 ${errors.image ? 'border-red-500' : ''}`}
            placeholder="https://example.com/image.jpg"
          />
          <PhotoIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
        {errors.image && (
          <p className="text-red-400 text-sm mt-1">{errors.image}</p>
        )}
        {formData.image && (
          <div className="mt-2">
            <img
              src={formData.image}
              alt="Preview"
              className="w-full h-32 object-cover rounded-lg"
              onError={() => setErrors(prev => ({ ...prev, image: 'Invalid image URL' }))}
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Update Ad' : 'Create Ad'}
        </button>
      </div>
    </form>
  )
}