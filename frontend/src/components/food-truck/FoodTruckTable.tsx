import DataTable from '@/components/shared/DataTable'

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

export default function FoodTruckTable({
  trucks,
  onDelete,
  onRowClick,
  emptyMessage,
}: {
  trucks: FoodTruck[]
  onDelete: (licensePlateNumber: string) => void
  onRowClick: (licensePlateNumber: string) => void
  emptyMessage: string
}) {
  return (
    <DataTable
      data={trucks}
      rowKey={(truck) => truck.licensePlateNumber}
      onRowClick={(truck) => onRowClick(truck.licensePlateNumber)}
      emptyMessage={emptyMessage}
      columns={[
        {
          id: 'licensePlateNumber',
          header: 'License Plate',
          cellClassName: 'font-mono text-gray-900',
          render: (truck) => truck.licensePlateNumber,
        },
        {
          id: 'truckName',
          header: 'Name',
          cellClassName: 'text-gray-900',
          render: (truck) => truck.truckName,
        },
        {
          id: 'cuisineType',
          header: 'Cuisine',
          cellClassName: 'text-gray-600',
          render: (truck) => truck.cuisineType,
        },
        {
          id: 'fuelType',
          header: 'Fuel',
          cellClassName: 'text-gray-600',
          render: (truck) => truck.fuelType,
        },
        {
          id: 'actions',
          header: '',
          headerClassName: 'text-right',
          cellClassName: 'text-right',
          render: (truck) => (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(truck.licensePlateNumber)
              }}
              className="text-red-600 hover:text-red-700 text-xs font-medium transition-colors hover:cursor-pointer"
            >
              Delete
            </button>
          ),
        },
      ]}
    />
  )
}
