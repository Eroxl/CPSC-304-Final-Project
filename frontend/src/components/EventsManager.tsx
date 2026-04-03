'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import EventCreateForm from '@/components/events/EventCreateForm'
import EventsListTable from '@/components/events/EventsListTable'
import GroupedEventsView from '@/components/events/GroupedEventsView'

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/events`
const LOCATIONS_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/locations`

type Event = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

type Staff = {
  employeeNumber: number
  name: string
  phone: string
  roleType: string
}

type TruckEventStaff = {
  licensePlateNumber: string
  truckName: string
  eventCount: number
  events: {
    eventName: string
    date: string
    startTime: string
    endTime: string
    staffCount: number
    staff: Staff[]
  }[]
}

type Location = {
  address: string
  locationName: string
  locationType: string
  pricePerHour: string
}

type ViewMode = 'list' | 'grouped'

export default function EventsManager({ initialEvents }: { initialEvents: Event[] }) {
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>(initialEvents)
  const [grouped, setGrouped] = useState<TruckEventStaff[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [minTruckEvents, setMinTruckEvents] = useState(1)
  const [minStaffEvents, setMinStaffEvents] = useState(1)

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [formError, setFormError] = useState('')

  const [locations, setLocations] = useState<Location[]>([])
  const [showLocationForm, setShowLocationForm] = useState(false)
  const [locAddress, setLocAddress] = useState('')
  const [locName, setLocName] = useState('')
  const [locType, setLocType] = useState('')
  const [locPrice, setLocPrice] = useState('')
  const [locFormError, setLocFormError] = useState('')

  const fetchLocations = useCallback(async () => {
    try {
      const res = await fetch(LOCATIONS_URL)
      if (res.ok) setLocations(await res.json())
    } catch {}
  }, [])

  useEffect(() => {
    fetchLocations()
  }, [fetchLocations])

  const handleCreateLocation = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    setLocFormError('')

    try {
      const res = await fetch(LOCATIONS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: locAddress,
          locationName: locName,
          locationType: locType,
          pricePerHour: Number(locPrice),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setLocFormError(data.error || 'Failed to create location')
        return
      }

      setAddress(locAddress)
      setLocAddress('')
      setLocName('')
      setLocType('')
      setLocPrice('')
      setShowLocationForm(false)
      await fetchLocations()
    } catch (err) {
      setLocFormError(String(err))
    }
  }

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      let url: string

      if (viewMode === 'grouped') {
        const params = new URLSearchParams({
          grouped: 'true',
          minTruckEvents: String(minTruckEvents),
          minStaffEvents: String(minStaffEvents),
        })
        url = `${API_URL}?${params}`
      } else {
        url = API_URL
      }

      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to fetch events')
      const data = await res.json()

      if (viewMode === 'grouped') {
        setGrouped(data)
        setEvents([])
      } else {
        setEvents(data)
        setGrouped([])
      }
      setError('')
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }, [viewMode, minTruckEvents, minStaffEvents])

  useEffect(() => {
    if (viewMode === 'list' && initialEvents.length > 0 && events === initialEvents) return
    fetchData()
  }, [fetchData])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, address, date, startTime, endTime }),
      })

      if (!res.ok) {
        const data = await res.json()
        setFormError(data.error || 'Failed to create event')
        return
      }

      setName('')
      setAddress('')
      setDate('')
      setStartTime('')
      setEndTime('')
      await fetchData()
    } catch (err) {
      setFormError(String(err))
    }
  }

  const handleDelete = async (eventName: string) => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(eventName)}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to delete event')
        return
      }

      await fetchData()
    } catch (err) {
      setError(String(err))
    }
  }

  return (
    <>
      <EventCreateForm
        eventValues={{ name, address, date, startTime, endTime }}
        locations={locations}
        showLocationForm={showLocationForm}
        locationValues={{
          locAddress,
          locName,
          locType,
          locPrice,
        }}
        formError={formError}
        locFormError={locFormError}
        onSubmit={handleCreate}
        onEventFieldChange={(field, value) => {
          if (field === 'name') setName(value)
          if (field === 'address') setAddress(value)
          if (field === 'date') setDate(value)
          if (field === 'startTime') setStartTime(value)
          if (field === 'endTime') setEndTime(value)
        }}
        onToggleLocationForm={() => setShowLocationForm(!showLocationForm)}
        onLocationFieldChange={(field, value) => {
          if (field === 'locAddress') setLocAddress(value)
          if (field === 'locName') setLocName(value)
          if (field === 'locType') setLocType(value)
          if (field === 'locPrice') setLocPrice(value)
        }}
        onCreateLocation={handleCreateLocation}
      />

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900 mr-auto">Events</h2>
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as ViewMode)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="list">List View</option>
            <option value="grouped">Grouped by Truck</option>
          </select>
        </div>

        {viewMode === 'grouped' && (
          <div className="px-6 py-3 border-b border-gray-200 bg-gray-50 flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2 text-gray-600">
              Min truck events:
              <input
                type="number"
                min={1}
                value={minTruckEvents}
                onChange={(e) => setMinTruckEvents(Math.max(1, parseInt(e.target.value) || 1))}
                className="border border-gray-300 rounded-md px-2 py-1 w-16 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </label>
            <label className="flex items-center gap-2 text-gray-600">
              Min staff events:
              <input
                type="number"
                min={1}
                value={minStaffEvents}
                onChange={(e) => setMinStaffEvents(Math.max(1, parseInt(e.target.value) || 1))}
                className="border border-gray-300 rounded-md px-2 py-1 w-16 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </label>
          </div>
        )}

        {error && (
          <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm text-center">Loading...</p>
        ) : viewMode === 'grouped' ? (
          <GroupedEventsView grouped={grouped} />
        ) : (
          <EventsListTable
            events={events}
            onDelete={handleDelete}
            onEventClick={(eventName) => router.push(`/events/${encodeURIComponent(eventName)}`)}
          />
        )}
      </div>
    </>
  )
}
