import FoodTruckEventsManager from '../../../../components/food-truck/FoodTruckEventsManager'
import FoodTruckOverviewPanel from '../../../../components/food-truck/FoodTruckOverviewPanel'

const API_URL = `${process.env.BACKEND_URL}/food-trucks`

type TruckEvent = {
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

export default async function FoodTruckEventsPage({ params }: { params: Promise<{ licensePlate: string }> }) {
  const { licensePlate } = await params
  let initialTruck = null
  let initialEvents: TruckEvent[] = []
  let initialAllStaff: Staff[] = []

  try {
    const [truckRes, eventsRes, staffRes] = await Promise.all([
      fetch(`${API_URL}/${encodeURIComponent(licensePlate)}`, { cache: 'no-store' }),
      fetch(`${API_URL}/${encodeURIComponent(licensePlate)}/events`, { cache: 'no-store' }),
      fetch(`${API_URL}/staff`, { cache: 'no-store' }),
    ])

    if (!truckRes.ok) {
      throw new Error('Failed to fetch food truck')
    }

    initialTruck = await truckRes.json()

    if (eventsRes.ok) {
      initialEvents = await eventsRes.json()
    }

    if (staffRes.ok) {
      initialAllStaff = await staffRes.json()
    }
  } catch {
    console.error(`Error fetching events/staff for food truck ${licensePlate}. Please ensure the backend server is running on http://localhost:4000`)
  }

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto mt-6 space-y-6">
        {initialTruck && (
          <FoodTruckOverviewPanel
            licensePlate={licensePlate}
            truck={initialTruck}
            activeTab="events"
          />
        )}
        <FoodTruckEventsManager
          licensePlate={licensePlate}
          initialEvents={initialEvents}
          initialAllStaff={initialAllStaff}
        />
      </div>
    </main>
  )
}
