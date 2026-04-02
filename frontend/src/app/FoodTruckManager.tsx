'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/food-trucks`

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

type FoodTruckGroup = {
  groupValue: string
  count: number
  trucks: FoodTruck[]
}

type GroupByField = 'none' | 'fuelType' | 'cuisineType'

const FUEL_TYPES: FuelType[] = ['Diesel', 'Gasoline', 'Electric', 'Hybrid']

function TruckTable({ trucks, onDelete, onRowClick }: { trucks: FoodTruck[]; onDelete: (lp: string) => void; onRowClick: (lp: string) => void }) {
  if (trucks.length === 0) {
    return <p className="px-6 py-8 text-gray-400 text-sm text-center">No food trucks found.</p>
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-gray-200 text-left text-gray-500 text-xs uppercase tracking-wide">
          <th className="px-6 py-3 font-medium">License Plate</th>
          <th className="px-6 py-3 font-medium">Name</th>
          <th className="px-6 py-3 font-medium">Cuisine</th>
          <th className="px-6 py-3 font-medium">Fuel</th>
          <th className="px-6 py-3"></th>
        </tr>
      </thead>
      <tbody>
        {trucks.map((truck) => (
          <tr
            key={truck.licensePlateNumber}
            onClick={() => onRowClick(truck.licensePlateNumber)}
            className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <td className="px-6 py-3 font-mono text-black">{truck.licensePlateNumber}</td>
            <td className="px-6 py-3 text-gray-900">{truck.truckName}</td>
            <td className="px-6 py-3 text-gray-600">{truck.cuisineType}</td>
            <td className="px-6 py-3 text-gray-600">{truck.fuelType}</td>
            <td className="px-6 py-3 text-right">
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(truck.licensePlateNumber) }}
                className="text-red-500 hover:text-red-700 text-xs font-medium transition-colors hover:cursor-pointer"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function FoodTruckManager({ initialTrucks }: { initialTrucks: FoodTruck[] }) {
  const [foodTrucks, setFoodTrucks] = useState<FoodTruck[]>(initialTrucks)
  const [groups, setGroups] = useState<FoodTruckGroup[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState('')
  const [groupBy, setGroupBy] = useState<GroupByField>('none')

  const [licensePlate, setLicensePlate] = useState('')
  const [truckName, setTruckName] = useState('')
  const [cuisineType, setCuisineType] = useState('')
  const [fuelType, setFuelType] = useState<FuelType>('Diesel')
  const [formError, setFormError] = useState('')

  const fetchFoodTrucks = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (groupBy !== 'none') params.set('groupBy', groupBy)

      const url = params.toString() ? `${API_URL}?${params}` : API_URL
      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to fetch food trucks')
      const data = await res.json()

      if (groupBy !== 'none') {
        setGroups(data)
        setFoodTrucks([])
      } else {
        setFoodTrucks(data)
        setGroups([])
      }
      setError('')
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }, [search, groupBy])

  useEffect(() => {
    if (
      !search && groupBy === 'none'
      && initialTrucks.length > 0 && foodTrucks === initialTrucks
    ) return;
    
    fetchFoodTrucks()
  }, [fetchFoodTrucks])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licensePlateNumber: licensePlate,
          truckName,
          cuisineType,
          fuelType,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setFormError(data.error || 'Failed to create food truck')
        return
      }

      setLicensePlate('')
      setTruckName('')
      setCuisineType('')
      setFuelType('Diesel')
      await fetchFoodTrucks()
    } catch (err) {
      setFormError(String(err))
    }
  }

  const router = useRouter()

  const handleRowClick = (licensePlateNumber: string) => {
    router.push(`/food-truck/${encodeURIComponent(licensePlateNumber)}`)
  }

  const handleDelete = async (licensePlateNumber: string) => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(licensePlateNumber)}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to delete food truck')
        return
      }

      await fetchFoodTrucks()
    } catch (err) {
      setError(String(err))
    }
  }

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
        <h2 className="text-lg font-medium text-gray-800 mb-4">Add a Food Truck</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="License Plate"
            value={licensePlate}
            onChange={(e) => setLicensePlate(e.target.value)}
            minLength={7}
            maxLength={7}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Truck Name"
            value={truckName}
            onChange={(e) => setTruckName(e.target.value)}
            maxLength={100}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Cuisine Type"
            value={cuisineType}
            onChange={(e) => setCuisineType(e.target.value)}
            maxLength={50}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={fuelType}
            onChange={(e) => setFuelType(e.target.value as FuelType)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            {FUEL_TYPES.map((ft) => (
              <option key={ft} value={ft}>{ft}</option>
            ))}
          </select>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors"
            >
              Add Food Truck
            </button>
          </div>
          {formError && (
            <p className="sm:col-span-2 text-red-600 text-sm">{formError}</p>
          )}
        </form>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center gap-3">
          <h2 className="text-lg font-medium text-gray-800 mr-auto">Food Trucks</h2>
          <input
            type="text"
            placeholder="Search by name or plate..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-56"
          />
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as GroupByField)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="none">No grouping</option>
            <option value="fuelType">Group by Fuel Type</option>
            <option value="cuisineType">Group by Cuisine</option>
          </select>
        </div>

        {error && (
          <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm text-center">Loading...</p>
        ) : groupBy !== 'none' ? (
          groups.length === 0 ? (
            <p className="px-6 py-8 text-gray-400 text-sm text-center">No food trucks yet. Add one above!</p>
          ) : (
            <div>
              {groups.map((group) => (
                <div key={group.groupValue}>
                  <div className="px-6 py-2 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">{group.groupValue}</span>
                    <span className="text-xs text-gray-400">({group.count})</span>
                  </div>
                  <TruckTable trucks={group.trucks} onDelete={handleDelete} onRowClick={handleRowClick} />
                </div>
              ))}
            </div>
          )
        ) : foodTrucks.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm text-center">
            {search ? 'No food trucks match your search.' : 'No food trucks yet. Add one above!'}
          </p>
        ) : (
          <TruckTable trucks={foodTrucks} onDelete={handleDelete} onRowClick={handleRowClick} />
        )}
      </div>
    </>
  )
}
