import EventsManager from '../../components/EventsManager'

const API_URL = `${process.env.BACKEND_URL}/events`

export default async function EventsPage() {
  let initialEvents = []

  try {
    const res = await fetch(API_URL, { cache: 'no-store' })
    if (!res.ok) {
      throw new Error('Failed to fetch events');
    }

    initialEvents = await res.json()
  } catch {
    console.error('Error fetching events. Please ensure the backend server is running on http://localhost:4000');
  }

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-semibold text-gray-900 mb-8">Events</h1>
        <EventsManager initialEvents={initialEvents} />
      </div>
    </main>
  )
}
