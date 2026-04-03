import EventDetail from '../../../components/EventDetail'

const EVENTS_API_URL = `${process.env.BACKEND_URL}/events`
const FOOD_TRUCKS_API_URL = `${process.env.BACKEND_URL}/food-trucks`

type Event = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

export default async function EventPage({ params }: { params: Promise<{ name: string }> }) {
  const { name: rawName } = await params
  let name = rawName

  try {
    name = decodeURIComponent(rawName)
  } catch {
    name = rawName
  }

  let initialEvent: Event | null = null
  let initialAssignedTrucks: FoodTruck[] = []
  let initialAllTrucks: FoodTruck[] = []

  try {
    const [eventRes, assignedRes, allTrucksRes] = await Promise.all([
      fetch(`${EVENTS_API_URL}/${encodeURIComponent(name)}`, { cache: 'no-store' }),
      fetch(`${EVENTS_API_URL}/${encodeURIComponent(name)}/trucks`, { cache: 'no-store' }),
      fetch(FOOD_TRUCKS_API_URL, { cache: 'no-store' }),
    ])

    if (eventRes.ok) {
      initialEvent = await eventRes.json()
    }

    if (assignedRes.ok) {
      initialAssignedTrucks = await assignedRes.json()
    }

    if (allTrucksRes.ok) {
      initialAllTrucks = await allTrucksRes.json()
    }
  } catch {
    console.error(`Error fetching event details for ${name}. Please ensure the backend server is running on http://localhost:4000`)
  }

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <EventDetail
          eventName={name}
          initialEvent={initialEvent}
          initialAssignedTrucks={initialAssignedTrucks}
          initialAllTrucks={initialAllTrucks}
        />
      </div>
    </main>
  )
}
