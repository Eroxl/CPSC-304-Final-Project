import FoodTruckManager from './FoodTruckManager'

const API_URL = `${process.env.BACKEND_URL}/food-trucks`

export default async function Home() {
  let initialTrucks = []

  try {
    const res = await fetch(API_URL, { cache: 'no-store' })
    if (!res.ok) {
      throw new Error('Failed to fetch food trucks');
    }

    initialTrucks = await res.json()
  } catch {
    console.error('Error fetching food trucks. Please ensure the backend server is running on http://localhost:4000');
  }

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold text-gray-900 mb-8">Food Truck Manager</h1>
        <FoodTruckManager initialTrucks={initialTrucks} />
      </div>
    </main>
  )
}
