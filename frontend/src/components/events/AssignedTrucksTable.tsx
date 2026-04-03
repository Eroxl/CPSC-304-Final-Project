import DataTable from '@/components/shared/DataTable'

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

export default function AssignedTrucksTable({
  assignedTrucks,
  loading,
  onUnassign,
}: {
  assignedTrucks: FoodTruck[]
  loading: boolean
  onUnassign: (licensePlateNumber: string) => void
}) {
  return (
    <DataTable
      data={assignedTrucks}
      rowKey={(truck) => truck.licensePlateNumber}
      emptyMessage="No trucks assigned yet."
      columns={[
        {
          id: 'truckName',
          header: 'Truck',
          cellClassName: 'text-gray-900',
          render: (truck) => truck.truckName,
        },
        {
          id: 'licensePlateNumber',
          header: 'License Plate',
          cellClassName: 'font-mono text-gray-700',
          render: (truck) => truck.licensePlateNumber,
        },
        {
          id: 'cuisineType',
          header: 'Cuisine',
          cellClassName: 'text-gray-600',
          render: (truck) => truck.cuisineType,
        },
        {
          id: 'actions',
          header: '',
          headerClassName: 'text-right',
          cellClassName: 'text-right',
          render: (truck) => (
            <button
              onClick={() => onUnassign(truck.licensePlateNumber)}
              disabled={loading}
              className="text-red-600 hover:text-red-700 text-xs font-medium transition-colors disabled:text-red-300"
            >
              Remove
            </button>
          ),
        },
      ]}
    />
  )
}
