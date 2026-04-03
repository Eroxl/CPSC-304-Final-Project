import FoodTruckStaffManager from '../../../../components/food-truck/FoodTruckStaffManager'
import FoodTruckOverviewPanel from '../../../../components/food-truck/FoodTruckOverviewPanel'

const API_URL = `${process.env.BACKEND_URL}/food-trucks`

type Staff = {
  employeeNumber: number
  name: string
  phone: string
  roleType: string
}

export default async function FoodTruckStaffPage({ params }: { params: Promise<{ licensePlate: string }> }) {
  const { licensePlate } = await params
  let initialTruck = null
  let initialAllStaff: Staff[] = []

  try {
    const [truckRes, staffRes] = await Promise.all([
      fetch(`${API_URL}/${encodeURIComponent(licensePlate)}`, { cache: 'no-store' }),
      fetch(`${API_URL}/staff`, { cache: 'no-store' }),
    ])

    if (!truckRes.ok) {
      throw new Error('Failed to fetch food truck')
    }

    initialTruck = await truckRes.json()

    if (staffRes.ok) {
      initialAllStaff = await staffRes.json()
    }
  } catch {
    console.error(`Error fetching staff for food truck ${licensePlate}. Please ensure the backend server is running on http://localhost:4000`)
  }

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto mt-6 space-y-6">
        {initialTruck && (
          <FoodTruckOverviewPanel
            licensePlate={licensePlate}
            truck={initialTruck}
            activeTab="staff"
          />
        )}
        <FoodTruckStaffManager
          licensePlate={licensePlate}
          initialAllStaff={initialAllStaff}
        />
      </div>
    </main>
  )
}
