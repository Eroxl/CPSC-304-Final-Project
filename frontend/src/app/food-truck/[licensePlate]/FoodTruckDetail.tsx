'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/food-trucks`

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

export default function FoodTruckDetail({ licensePlate, initialTruck }: { licensePlate: string; initialTruck: FoodTruck | null }) {
  const router = useRouter()
  const [truck, setTruck] = useState<FoodTruck | null>(initialTruck)
  const [loading, setLoading] = useState(!initialTruck)
  const [error, setError] = useState('')

  useEffect(() => {
    if (initialTruck) return

    const fetchTruck = async () => {
      try {
        const res = await fetch(`${API_URL}/${encodeURIComponent(licensePlate)}`)
        if (!res.ok) {
          setError(res.status === 404 ? 'Food truck not found' : 'Failed to fetch food truck')
          return
        }
        setTruck(await res.json())
      } catch (err) {
        setError(String(err))
      } finally {
        setLoading(false)
      }
    }

    fetchTruck()
  }, [licensePlate, initialTruck])

  const handleDelete = async () => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(licensePlate)}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to delete food truck')
        return
      }

      router.push('/')
    } catch (err) {
      setError(String(err))
    }
  }

  return (
    <>
      <Link href="/" className="text-sm text-blue-600 hover:text-blue-800 transition-colors">
        &larr; Back to all trucks
      </Link>

      {loading ? (
        <p className="mt-8 text-gray-400 text-sm">Loading...</p>
      ) : error ? (
        <div className="mt-8 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      ) : truck && (
        <div className="mt-6 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-6">{truck.truckName}</h1>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-500">License Plate</dt>
              <dd className="mt-1 font-mono text-gray-900">{truck.licensePlateNumber}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Cuisine Type</dt>
              <dd className="mt-1 text-gray-900">{truck.cuisineType}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Fuel Type</dt>
              <dd className="mt-1 text-gray-900">{truck.fuelType}</dd>
            </div>
          </dl>
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={handleDelete}
              className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
            >
              Delete this truck
            </button>
          </div>
        </div>
      )}
    </>
  )
}
