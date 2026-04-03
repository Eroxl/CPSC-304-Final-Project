'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import FoodTruckTable from '@/components/food-truck/FoodTruckTable'
import DataTable from '@/components/shared/DataTable'

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/food-trucks`

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid'

type FoodTruck = {
  licensePlateNumber: string
  truckName: string
  cuisineType: string
  fuelType: FuelType
}

type FoodTruckGroup = {
  groupValue: string
  count: number
  trucks: FoodTruck[]
}

type GroupByField = 'none' | 'fuelType' | 'cuisineType'
type ProjectableColumn = 'licensePlateNumber' | 'truckName' | 'cuisineType' | 'fuelType'
type ProjectionRow = Partial<Record<ProjectableColumn, string>> & { __rowId: string }

const FUEL_TYPES: FuelType[] = ['Diesel', 'Gasoline', 'Electric', 'Hybrid']

const PROJECTABLE_COLUMNS: Array<{ key: ProjectableColumn; label: string }> = [
  { key: 'licensePlateNumber', label: 'License Plate Number' },
  { key: 'truckName', label: 'Truck Name' },
  { key: 'cuisineType', label: 'Cuisine Type' },
  { key: 'fuelType', label: 'Fuel Type' },
]

export default function FoodTruckManager({ initialTrucks }: { initialTrucks: FoodTruck[] }) {
  const [foodTrucks, setFoodTrucks] = useState<FoodTruck[]>(initialTrucks)
  const [groups, setGroups] = useState<FoodTruckGroup[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState('')
  const [groupBy, setGroupBy] = useState<GroupByField>('none')
  const [projectionColumns, setProjectionColumns] = useState<ProjectableColumn[]>(['licensePlateNumber'])
  const [projectionRows, setProjectionRows] = useState<ProjectionRow[]>([])
  const [projectionLoading, setProjectionLoading] = useState(false)
  const [isProjectionMode, setIsProjectionMode] = useState(false)

  const [licensePlate, setLicensePlate] = useState('')
  const [truckName, setTruckName] = useState('')
  const [cuisineType, setCuisineType] = useState('')
  const [fuelType, setFuelType] = useState<FuelType>('Diesel')
  const [formError, setFormError] = useState('')

  const fetchFoodTrucks = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (groupBy !== 'none') params.set('groupBy', groupBy)

      const url = params.toString() ? `${API_URL}?${params}` : API_URL
      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to fetch food trucks')
      const data = await res.json()

      if (groupBy !== 'none') {
        setGroups(data)
        setFoodTrucks([])
      } else {
        setFoodTrucks(data)
        setGroups([])
      }
      setProjectionRows([])
      setIsProjectionMode(false)
      setError('')
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }, [search, groupBy])

  useEffect(() => {
    if (
      !search && groupBy === 'none'
      && initialTrucks.length > 0 && foodTrucks === initialTrucks
    ) return;
    
    fetchFoodTrucks()
  }, [fetchFoodTrucks])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licensePlateNumber: licensePlate,
          truckName,
          cuisineType,
          fuelType,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setFormError(data.error || 'Failed to create food truck')
        return
      }

      setLicensePlate('')
      setTruckName('')
      setCuisineType('')
      setFuelType('Diesel')
      await fetchFoodTrucks()
    } catch (err) {
      setFormError(String(err))
    }
  }

  const router = useRouter()

  const handleRowClick = (licensePlateNumber: string) => {
    router.push(`/food-truck/${encodeURIComponent(licensePlateNumber)}`)
  }

  const handleDelete = async (licensePlateNumber: string) => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(licensePlateNumber)}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to delete food truck')
        return
      }

      await fetchFoodTrucks()
    } catch (err) {
      setError(String(err))
    }
  }

  const toggleProjectionColumn = (column: ProjectableColumn) => {
    setProjectionColumns((previousColumns) => {
      if (previousColumns.includes(column)) {
        return previousColumns.filter((currentColumn) => currentColumn !== column)
      }
      return [...previousColumns, column]
    })
  }

  const moveProjectionColumn = (index: number, direction: 'up' | 'down') => {
    setProjectionColumns((previousColumns) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= previousColumns.length) return previousColumns

      const nextColumns = [...previousColumns]
      const currentColumn = nextColumns[index]
      nextColumns[index] = nextColumns[targetIndex]
      nextColumns[targetIndex] = currentColumn
      return nextColumns
    })
  }

  const executeProjection = async () => {
    if (projectionColumns.length === 0) {
      setError('Select at least one column for projection.')
      return
    }

    try {
      setProjectionLoading(true)
      const res = await fetch(`${API_URL}/projection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnsInOrder: projectionColumns }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to run projection query')
        return
      }

      const data = (await res.json()) as Array<Partial<Record<ProjectableColumn, string>>>
      const rows = data.map((row, index) => ({
        ...row,
        __rowId: `projection-row-${index}`,
      }))

      setProjectionRows(rows)
      setGroups([])
      setIsProjectionMode(true)
      setError('')
    } catch (err) {
      setError(String(err))
    } finally {
      setProjectionLoading(false)
    }
  }

  const projectionTableColumns = projectionColumns.map((column) => ({
    id: column,
    header: PROJECTABLE_COLUMNS.find((projectableColumn) => projectableColumn.key === column)?.label ?? column,
    render: (row: ProjectionRow) => row[column] ?? '—',
  }))

  const truckNameToPlateMap = new Map<string, string>(
    [...initialTrucks, ...foodTrucks].map((truck) => [truck.truckName, truck.licensePlateNumber]),
  )

  const resolveProjectionLicensePlate = (row: ProjectionRow) => {
    if (row.licensePlateNumber) return row.licensePlateNumber
    if (row.truckName) return truckNameToPlateMap.get(row.truckName)
    return undefined
  }

  const canNavigateProjectionRows = projectionRows.length > 0 && projectionRows.every((row) => Boolean(resolveProjectionLicensePlate(row)))

  const handleProjectionRowClick = (row: ProjectionRow) => {
    const licensePlateNumber = resolveProjectionLicensePlate(row)
    if (!licensePlateNumber) return
    handleRowClick(licensePlateNumber)
  }

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Add a Food Truck</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="License Plate"
            value={licensePlate}
            onChange={(e) => setLicensePlate(e.target.value)}
            minLength={7}
            maxLength={7}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Truck Name"
            value={truckName}
            onChange={(e) => setTruckName(e.target.value)}
            maxLength={100}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Cuisine Type"
            value={cuisineType}
            onChange={(e) => setCuisineType(e.target.value)}
            maxLength={50}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={fuelType}
            onChange={(e) => setFuelType(e.target.value as FuelType)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            {FUEL_TYPES.map((ft) => (
              <option key={ft} value={ft}>{ft}</option>
            ))}
          </select>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors"
            >
              Add Food Truck
            </button>
          </div>
          {formError && (
            <p className="sm:col-span-2 text-red-600 text-sm">{formError}</p>
          )}
        </form>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900 mr-auto">Food Trucks</h2>
          <input
            type="text"
            placeholder="Search by name or plate..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-56"
          />
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as GroupByField)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="none">No grouping</option>
            <option value="fuelType">Group by Fuel Type</option>
            <option value="cuisineType">Group by Cuisine</option>
          </select>
        </div>

        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Projection Columns</p>
            <p className="text-xs text-gray-500">Select columns and order them before running the projection query.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PROJECTABLE_COLUMNS.map((column) => {
              const isChecked = projectionColumns.includes(column.key)
              return (
                <label key={column.key} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleProjectionColumn(column.key)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  {column.label}
                </label>
              )
            })}
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Selected Order</p>
            {projectionColumns.length === 0 ? (
              <p className="text-sm text-gray-400">No columns selected.</p>
            ) : (
              <div className="space-y-2">
                {projectionColumns.map((column, index) => (
                  <div key={column} className="flex items-center gap-3 bg-white border border-gray-200 rounded-md px-3 py-2">
                    <span className="text-xs text-gray-400 w-6">{index + 1}</span>
                    <span className="text-sm text-gray-700 flex-1">
                      {PROJECTABLE_COLUMNS.find((projectableColumn) => projectableColumn.key === column)?.label ?? column}
                    </span>
                    <button
                      type="button"
                      onClick={() => moveProjectionColumn(index, 'up')}
                      disabled={index === 0}
                      className="text-xs border border-gray-300 rounded px-2 py-1 disabled:opacity-40"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      onClick={() => moveProjectionColumn(index, 'down')}
                      disabled={index === projectionColumns.length - 1}
                      className="text-xs border border-gray-300 rounded px-2 py-1 disabled:opacity-40"
                    >
                      Down
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={executeProjection}
              disabled={projectionLoading || projectionColumns.length === 0}
              className="bg-gray-900 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-black transition-colors disabled:opacity-50"
            >
              {projectionLoading ? 'Running...' : 'Execute Projection'}
            </button>
          </div>
        </div>

        {error && (
          <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading || projectionLoading ? (
          <p className="px-6 py-8 text-gray-400 text-sm text-center">Loading...</p>
        ) : isProjectionMode ? (
          <>
            {!canNavigateProjectionRows && projectionRows.length > 0 && (
              <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 text-amber-800 text-sm">
                Include License Plate Number or Truck Name in the projection to enable row click-through to full truck details.
              </div>
            )}
            <DataTable
              data={projectionRows}
              columns={projectionTableColumns}
              rowKey={(row) => row.__rowId}
              onRowClick={canNavigateProjectionRows ? handleProjectionRowClick : undefined}
              emptyMessage="No food trucks found for this projection."
            />
          </>
        ) : groupBy !== 'none' ? (
          groups.length === 0 ? (
            <p className="px-6 py-8 text-gray-400 text-sm text-center">No food trucks yet. Add one above!</p>
          ) : (
            <div>
              {groups.map((group) => (
                <div key={group.groupValue}>
                  <div className="px-6 py-2 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">{group.groupValue}</span>
                    <span className="text-xs text-gray-400">({group.count})</span>
                  </div>
                  <FoodTruckTable
                    trucks={group.trucks}
                    onDelete={handleDelete}
                    onRowClick={handleRowClick}
                    emptyMessage="No food trucks found."
                  />
                </div>
              ))}
            </div>
          )
        ) : foodTrucks.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm text-center">
            {search ? 'No food trucks match your search.' : 'No food trucks yet. Add one above!'}
          </p>
        ) : (
          <FoodTruckTable
            trucks={foodTrucks}
            onDelete={handleDelete}
            onRowClick={handleRowClick}
            emptyMessage="No food trucks found."
          />
        )}
      </div>
    </>
  )
}
