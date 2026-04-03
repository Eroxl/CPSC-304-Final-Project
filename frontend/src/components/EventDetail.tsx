'use client'

import { useMemo, useState } from 'react'
import AssignedTrucksTable from '@/components/events/AssignedTrucksTable'
import {
  formatDisplayAddress,
  formatDisplayDate,
  formatEventTimeRange,
} from '@/components/shared/displayFormatters'

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type Event = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

const EVENTS_API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/events`

export default function EventDetail({
  eventName,
  initialEvent,
  initialAssignedTrucks,
  initialAllTrucks,
}: {
  eventName: string
  initialEvent: Event | null
  initialAssignedTrucks: FoodTruck[]
  initialAllTrucks: FoodTruck[]
}) {
  const [event] = useState<Event | null>(initialEvent)
  const [assignedTrucks, setAssignedTrucks] = useState<FoodTruck[]>(initialAssignedTrucks)
  const [allTrucks] = useState<FoodTruck[]>(initialAllTrucks)
  const [selectedTruck, setSelectedTruck] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const availableTrucks = useMemo(() => {
    const assigned = new Set(assignedTrucks.map((truck) => truck.licensePlateNumber))
    return allTrucks.filter((truck) => !assigned.has(truck.licensePlateNumber))
  }, [allTrucks, assignedTrucks])

  const fetchAssignedTrucks = async () => {
    const res = await fetch(`${EVENTS_API_URL}/${encodeURIComponent(eventName)}/trucks`)
    if (!res.ok) {
      throw new Error('Failed to refresh assigned trucks')
    }
    const refreshedTrucks = await res.json()
    setAssignedTrucks(refreshedTrucks)
  }

  const handleAssignTruck = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!selectedTruck) {
      setError('Please select a truck to assign')
      return
    }

    try {
      setLoading(true)
      const res = await fetch(`${EVENTS_API_URL}/${encodeURIComponent(eventName)}/trucks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licensePlateNumber: selectedTruck }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to assign truck')
        return
      }

      await fetchAssignedTrucks()
      setSelectedTruck('')
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleUnassignTruck = async (licensePlateNumber: string) => {
    setError('')

    try {
      setLoading(true)
      const res = await fetch(
        `${EVENTS_API_URL}/${encodeURIComponent(eventName)}/trucks/${encodeURIComponent(licensePlateNumber)}`,
        { method: 'DELETE' },
      )

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to remove truck from event')
        return
      }

      await fetchAssignedTrucks()
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  if (!event) {
    return (
      <div className="mt-8 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-red-600 text-sm">Event not found.</p>
      </div>
    )
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">{event.name}</h1>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">Address</dt>
            <dd className="mt-1 text-gray-900">{formatDisplayAddress(event.address)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Date</dt>
            <dd className="mt-1 text-gray-900">{formatDisplayDate(event.date)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Time</dt>
            <dd className="mt-1 text-gray-900">{formatEventTimeRange(event.startTime, event.endTime)}</dd>
          </div>
        </dl>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Assign Truck</h2>
        <form onSubmit={handleAssignTruck} className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedTruck}
            onChange={(e) => setSelectedTruck(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white flex-1"
          >
            <option value="">Select a truck...</option>
            {availableTrucks.map((truck) => (
              <option key={truck.licensePlateNumber} value={truck.licensePlateNumber}>
                {truck.truckName} ({truck.licensePlateNumber})
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading || availableTrucks.length === 0}
            className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          >
            Assign
          </button>
        </form>
        {availableTrucks.length === 0 && (
          <p className="mt-3 text-sm text-gray-500">All trucks are already assigned to this event.</p>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Assigned Trucks</h2>
        </div>
        <AssignedTrucksTable
          assignedTrucks={assignedTrucks}
          loading={loading}
          onUnassign={handleUnassignTruck}
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
