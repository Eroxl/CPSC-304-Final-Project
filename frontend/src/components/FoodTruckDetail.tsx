'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/food-trucks`

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

type Staff = {
  employeeNumber: number
  name: string
  phone: string
  roleType: string
}

export default function FoodTruckDetail({
  licensePlate,
  initialTruck,
}: {
  licensePlate: string
  initialTruck: FoodTruck | null
  initialEvents?: never[]
  initialAllStaff?: Staff[]
}) {
  const router = useRouter()
  const [truck, setTruck] = useState<FoodTruck | null>(initialTruck)
  const [loading, setLoading] = useState(!initialTruck)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        if (!initialTruck) {
          const truckRes = await fetch(`${API_URL}/${encodeURIComponent(licensePlate)}`)
          if (!truckRes.ok) {
            setError(truckRes.status === 404 ? 'Food truck not found' : 'Failed to fetch food truck')
            return
          }
          setTruck(await truckRes.json())
        }

      } catch (err) {
        setError(String(err))
      } finally {
        setLoading(false)
      }
    }

    fetchData()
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
      {loading ? (
        <p className="mt-8 text-gray-400 text-sm">Loading...</p>
      ) : !truck ? (
        <div className="mt-8 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-red-600 text-sm">{error || 'Food truck not found'}</p>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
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
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <Link
                  href={`/food-truck/${encodeURIComponent(licensePlate)}/events`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                >
                  Manage Events
                </Link>
                <Link
                  href={`/food-truck/${encodeURIComponent(licensePlate)}/staff`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                >
                  Manage Staff
                </Link>
              </div>
              <button
                onClick={handleDelete}
                className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
              >
                Delete this truck
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md px-4 py-3 text-red-700 text-sm">
              {error}
            </div>
          )}
        </div>
      )}
    </>
  )
}
