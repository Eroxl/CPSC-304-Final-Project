'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import EventCreateForm from '@/components/events/EventCreateForm'
import EventsListTable from '@/components/events/EventsListTable'
import GroupedEventsView from '@/components/events/GroupedEventsView'
import { formatDisplayAddress } from '@/components/shared/displayFormatters'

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

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: string
}

type TruckEventCount = {
  licensePlateNumber: string
  truckName: string
  totalEvents: number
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
  const [divisionTrucks, setDivisionTrucks] = useState<FoodTruck[]>([])
  const [divisionLoading, setDivisionLoading] = useState(false)
  const [havingRows, setHavingRows] = useState<TruckEventCount[]>([])
  const [havingLoading, setHavingLoading] = useState(false)

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [formError, setFormError] = useState('')

  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [editAddress, setEditAddress] = useState('')
  const [editDate, setEditDate] = useState('')
  const [editStartTime, setEditStartTime] = useState('')
  const [editEndTime, setEditEndTime] = useState('')
  const [editFormError, setEditFormError] = useState('')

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

  const handleFetchTrucksAtAllEvents = async () => {
    try {
      setDivisionLoading(true)
      const res = await fetch(`${API_URL}/reports/trucks-at-all-events`)
      if (!res.ok) throw new Error('Failed to fetch trucks at every event')
      const data = await res.json()
      setDivisionTrucks(data)
      setError('')
    } catch (err) {
      setError(String(err))
      setDivisionTrucks([])
    } finally {
      setDivisionLoading(false)
    }
  }

  const handleFetchTrucksWithThreePlusEvents = async () => {
    try {
      setHavingLoading(true)
      const res = await fetch(`${API_URL}/reports/trucks-with-three-plus-events`)
      if (!res.ok) throw new Error('Failed to fetch trucks with at least three events')
      const data = await res.json()
      setHavingRows(data)
      setError('')
    } catch (err) {
      setError(String(err))
      setHavingRows([])
    } finally {
      setHavingLoading(false)
    }
  }

  const handleStartEdit = (event: Event) => {
    setEditingEvent(event)
    setEditAddress(event.address)
    setEditDate(event.date)
    setEditStartTime(event.startTime)
    setEditEndTime(event.endTime)
    setEditFormError('')
  }

  const handleCancelEdit = () => {
    setEditingEvent(null)
    setEditFormError('')
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!editingEvent) return

    setEditFormError('')

    const patch: Partial<Omit<Event, 'name'>> = {}
    if (editAddress !== editingEvent.address) patch.address = editAddress
    if (editDate !== editingEvent.date) patch.date = editDate
    if (editStartTime !== editingEvent.startTime) patch.startTime = editStartTime
    if (editEndTime !== editingEvent.endTime) patch.endTime = editEndTime

    if (Object.keys(patch).length === 0) {
      setEditFormError('No changes to save.')
      return
    }

    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(editingEvent.name)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })

      if (!res.ok) {
        const data = await res.json()
        setEditFormError(data.error || 'Failed to update event')
        return
      }

      await fetchData()
      setEditingEvent(null)
    } catch (err) {
      setEditFormError(String(err))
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
          <button
            type="button"
            onClick={handleFetchTrucksAtAllEvents}
            className="bg-emerald-600 text-white text-sm font-medium rounded-md px-3 py-1.5 hover:bg-emerald-700 transition-colors"
          >
            Trucks at Every Event
          </button>
          <button
            type="button"
            onClick={handleFetchTrucksWithThreePlusEvents}
            className="bg-indigo-600 text-white text-sm font-medium rounded-md px-3 py-1.5 hover:bg-indigo-700 transition-colors"
          >
            Trucks with 3+ Events
          </button>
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

        {(divisionLoading || divisionTrucks.length > 0) && (
          <div className="px-6 py-4 border-b border-gray-200 bg-emerald-50/40">
            <h3 className="text-sm font-semibold text-emerald-800 mb-3">Trucks Scheduled for All Events</h3>
            {divisionLoading ? (
              <p className="text-sm text-emerald-700">Loading report...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-emerald-900 border-b border-emerald-200">
                    <tr>
                      <th className="py-2 pr-4 font-medium">License Plate</th>
                      <th className="py-2 pr-4 font-medium">Truck Name</th>
                      <th className="py-2 pr-4 font-medium">Cuisine Type</th>
                      <th className="py-2 font-medium">Fuel Type</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700">
                    {divisionTrucks.map((truck) => (
                      <tr key={truck.licensePlateNumber} className="border-b border-emerald-100 last:border-0">
                        <td className="py-2 pr-4">{truck.licensePlateNumber}</td>
                        <td className="py-2 pr-4">{truck.truckName}</td>
                        <td className="py-2 pr-4">{truck.cuisineType}</td>
                        <td className="py-2">{truck.fuelType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {(havingLoading || havingRows.length > 0) && (
          <div className="px-6 py-4 border-b border-gray-200 bg-indigo-50/40">
            <h3 className="text-sm font-semibold text-indigo-800 mb-3">Trucks With At Least 3 Scheduled Events</h3>
            {havingLoading ? (
              <p className="text-sm text-indigo-700">Loading report...</p>
            ) : havingRows.length === 0 ? (
              <p className="text-sm text-indigo-700">No trucks currently meet this threshold.</p>
            ) : (
              <div className="space-y-2">
                {havingRows.map((row) => (
                  <div
                    key={row.licensePlateNumber}
                    className="rounded-md border border-indigo-100 bg-white px-3 py-2 text-sm flex items-center gap-3"
                  >
                    <span className="font-medium text-gray-900">{row.truckName}</span>
                    <span className="font-mono text-xs text-gray-500">{row.licensePlateNumber}</span>
                    <span className="ml-auto text-indigo-700 font-medium">{row.totalEvents} events</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {editingEvent && (
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Edit event: {editingEvent.name}</h3>
            <form onSubmit={handleUpdate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                required
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="">Select location...</option>
                {locations.map((loc) => (
                  <option key={loc.address} value={loc.address}>
                    {loc.locationName} - {formatDisplayAddress(loc.address)}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                required
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="time"
                value={editStartTime}
                onChange={(e) => setEditStartTime(e.target.value)}
                required
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="time"
                value={editEndTime}
                onChange={(e) => setEditEndTime(e.target.value)}
                required
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="sm:col-span-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-gray-600 hover:text-gray-800 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
              {editFormError && (
                <p className="sm:col-span-2 text-red-600 text-sm">{editFormError}</p>
              )}
            </form>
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
            onEdit={handleStartEdit}
            onEventClick={(eventName) => router.push(`/events/${encodeURIComponent(eventName)}`)}
          />
        )}
      </div>
    </>
  )
}
