'use client'

import { useEffect, useState } from 'react'
import TruckEventStaffAssignments from '@/components/food-truck/TruckEventStaffAssignments'

type Staff = {
  employeeNumber: number
  name: string
  phone: string
  roleType: string
}

type TruckEvent = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/food-trucks`
const EVENTS_API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/events`

export default function FoodTruckEventsManager({
  licensePlate,
  initialEvents,
  initialAllStaff,
}: {
  licensePlate: string
  initialEvents: TruckEvent[]
  initialAllStaff: Staff[]
}) {
  const [events, setEvents] = useState<TruckEvent[]>(initialEvents)
  const [allStaff, setAllStaff] = useState<Staff[]>(initialAllStaff)
  const [assignedStaffByEvent, setAssignedStaffByEvent] = useState<Record<string, Staff[]>>({})
  const [selectedStaffByEvent, setSelectedStaffByEvent] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchEventStaff = async (eventName: string) => {
    const response = await fetch(
      `${EVENTS_API_URL}/${encodeURIComponent(eventName)}/trucks/${encodeURIComponent(licensePlate)}/staff`,
    )

    if (!response.ok) {
      return [] as Staff[]
    }

    return await response.json() as Staff[]
  }

  const refreshAssignments = async () => {
    const eventsResponse = await fetch(`${API_URL}/${encodeURIComponent(licensePlate)}/events`)
    if (!eventsResponse.ok) {
      throw new Error('Failed to fetch truck events')
    }

    const refreshedEvents = await eventsResponse.json() as TruckEvent[]
    setEvents(refreshedEvents)

    const eventStaffEntries = await Promise.all(
      refreshedEvents.map(async (event) => [event.name, await fetchEventStaff(event.name)] as const),
    )

    setAssignedStaffByEvent(Object.fromEntries(eventStaffEntries))
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (initialAllStaff.length === 0) {
          const staffRes = await fetch(`${API_URL}/staff`)
          if (staffRes.ok) {
            setAllStaff(await staffRes.json())
          }
        }

        await refreshAssignments()
      } catch (err) {
        setError(String(err))
      }
    }

    fetchData()
  }, [licensePlate, initialAllStaff.length])

  const handleAssignStaff = async (e: React.FormEvent, eventName: string) => {
    e.preventDefault()
    setError('')

    const selectedEmployeeNumber = selectedStaffByEvent[eventName]
    if (!selectedEmployeeNumber) {
      setError('Please select a staff member to assign')
      return
    }

    try {
      setLoading(true)
      const res = await fetch(
        `${EVENTS_API_URL}/${encodeURIComponent(eventName)}/trucks/${encodeURIComponent(licensePlate)}/staff`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeNumber: Number(selectedEmployeeNumber) }),
        },
      )

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to assign staff member')
        return
      }

      await refreshAssignments()
      setSelectedStaffByEvent((prev) => ({ ...prev, [eventName]: '' }))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleUnassignStaff = async (eventName: string, employeeNumber: number) => {
    setError('')

    try {
      setLoading(true)
      const res = await fetch(
        `${EVENTS_API_URL}/${encodeURIComponent(eventName)}/trucks/${encodeURIComponent(licensePlate)}/staff/${employeeNumber}`,
        { method: 'DELETE' },
      )

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to remove staff member')
        return
      }

      await refreshAssignments()
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <TruckEventStaffAssignments
        events={events}
        assignedStaffByEvent={assignedStaffByEvent}
        allStaff={allStaff}
        selectedStaffByEvent={selectedStaffByEvent}
        loading={loading}
        onSelectedStaffChange={(eventName, employeeNumber) => {
          setSelectedStaffByEvent((prev) => ({ ...prev, [eventName]: employeeNumber }))
        }}
        onAssign={handleAssignStaff}
        onUnassign={handleUnassignStaff}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
