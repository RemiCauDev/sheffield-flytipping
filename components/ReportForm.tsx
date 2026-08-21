'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

type Category = {
  id: string
  name: string
}

const SHEFFIELD_COUNCIL_ID = '3933397e-b946-424f-82ff-89897dc27dd5'

export default function ReportForm({ categories }: { categories: Category[] }) {
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [locationError, setLocationError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState(false)

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude)
        setLongitude(position.coords.longitude)
      },
      (error) => {
        setLocationError('Could not get your location: ' + error.message)
      }
    )
  }, [])

  async function handleSubmit() {
    setSubmitError('')

    if (!selectedCategory || !selectedSize || !latitude || !longitude) {
      setSubmitError('Please fill in all fields and allow location access.')
      return
    }

    setSubmitting(true)

    const { error } = await supabase.from('reports').insert({
      council_id: SHEFFIELD_COUNCIL_ID,
      category_id: selectedCategory,
      size: selectedSize,
      location: `POINT(${longitude} ${latitude})`,
      photo_url: 'https://placeholder.com/temporary-photo.jpg',
    })

    setSubmitting(false)

    if (error) {
      setSubmitError('Something went wrong: ' + error.message)
    } else {
      setSubmitSuccess(true)
    }
  }

  if (submitSuccess) {
    return <p>Thank you — your report has been submitted!</p>
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <label>Category:</label>
        <br />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">-- Select a category --</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label>Size:</label>
        <br />
        <select
          value={selectedSize}
          onChange={(e) => setSelectedSize(e.target.value)}
        >
          <option value="">-- Select a size --</option>
          <option value="Single item">Single item</option>
          <option value="Car boot load">Car boot load</option>
          <option value="Van load">Van load</option>
          <option value="Large/multiple loads">Large/multiple loads</option>
        </select>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label>Your location:</label>
        <br />
        {locationError && <span style={{ color: 'red' }}>{locationError}</span>}
        {latitude && longitude && (
          <span>{latitude.toFixed(5)}, {longitude.toFixed(5)}</span>
        )}
        {!latitude && !locationError && <span>Getting your location...</span>}
      </div>

      {submitError && <p style={{ color: 'red' }}>{submitError}</p>}

      <button onClick={handleSubmit} disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Report'}
      </button>
    </div>
  )
}