import FoodTruckDetail from './FoodTruckDetail'

const API_URL = `${process.env.BACKEND_URL}/food-trucks`

export default async function FoodTruckPage({ params }: { params: Promise<{ licensePlate: string }> }) {
  const { licensePlate } = await params
  let initialTruck = null

  try {
    const res = await fetch(`${API_URL}/${encodeURIComponent(licensePlate)}`, { cache: 'no-store' })
    if (res.ok) {
      initialTruck = await res.json()
    }
  } catch {
    // Backend may be unreachable at SSR time — client will retry
  }

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <FoodTruckDetail licensePlate={licensePlate} initialTruck={initialTruck} />
      </div>
    </main>
  )
}
