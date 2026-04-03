import Link from 'next/link'
import FoodTruckManager from '../components/FoodTruckManager'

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
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Food Truck Manager</h1>
        </div>
        <FoodTruckManager initialTrucks={initialTrucks} />
      </div>
    </main>
  )
}
