import Link from 'next/link'

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

type Tab = 'events' | 'staff'

export default function FoodTruckOverviewPanel({
  licensePlate,
  truck,
  activeTab,
}: {
  licensePlate: string
  truck: FoodTruck
  activeTab: Tab
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-4">{truck.truckName}</h1>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-gray-500">License Plate</dt>
          <dd className="mt-1 font-mono text-gray-900">{truck.licensePlateNumber}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Cuisine Type</dt>
          <dd className="mt-1 text-gray-900">{truck.cuisineType}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Fuel Type</dt>
          <dd className="mt-1 text-gray-900">{truck.fuelType}</dd>
        </div>
      </dl>

      <div className="mt-6 pt-4 border-t border-gray-200 flex flex-wrap items-center gap-2">
        {activeTab === 'events' ? (
          <span className="text-sm font-medium text-gray-700">Events</span>
        ) : (
          <Link href={`/food-truck/${encodeURIComponent(licensePlate)}/events`} className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">
            Events
          </Link>
        )}
        <span className="text-gray-300">|</span>
        {activeTab === 'staff' ? (
          <span className="text-sm font-medium text-gray-700">Staff</span>
        ) : (
          <Link href={`/food-truck/${encodeURIComponent(licensePlate)}/staff`} className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">
            Staff
          </Link>
        )}
      </div>
    </div>
  )
}
