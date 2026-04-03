'use client'

import { useEffect, useState } from 'react'
import StaffManager from '@/components/food-truck/StaffManager'

type Staff = {
  employeeNumber: number
  name: string
  phone: string
  roleType: string
}

type ConditionField = 'employeeNumber' | 'name' | 'phone' | 'roleType'
type ConditionOperator =
  | 'equals'
  | 'not equals'
  | 'less than'
  | 'less than or equal to'
  | 'greater than'
  | 'greater than or equal to'
  | 'contains'
type ConditionConnector = 'and' | 'or'

type SelectionCondition = {
  id: string
  field: ConditionField
  operator: ConditionOperator
  value: string
  connector: ConditionConnector
}

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/food-trucks`
const generateRandomEmployeeNumber = () => String(Math.floor(100000 + Math.random() * 900000))
const createSelectionCondition = (): SelectionCondition => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  field: 'name',
  operator: 'contains',
  value: '',
  connector: 'and',
})

export default function FoodTruckStaffManager({
  licensePlate,
  initialAllStaff,
}: {
  licensePlate: string
  initialAllStaff: Staff[]
}) {
  const [allStaff, setAllStaff] = useState<Staff[]>(initialAllStaff)
  const [staffForm, setStaffForm] = useState({
    employeeNumber: '',
    name: '',
    phone: '',
    roleType: 'Chef',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectionConditions, setSelectionConditions] = useState<SelectionCondition[]>([createSelectionCondition()])
  const [selectionResults, setSelectionResults] = useState<Staff[] | null>(null)

  const refreshStaff = async () => {
    const staffRes = await fetch(`${API_URL}/staff`)
    if (!staffRes.ok) {
      throw new Error('Failed to fetch staff')
    }
    setAllStaff(await staffRes.json())
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (initialAllStaff.length === 0) {
          await refreshStaff()
        }
      } catch (err) {
        setError(String(err))
      }
    }

    fetchData()
  }, [licensePlate, initialAllStaff.length])

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      setLoading(true)
      const res = await fetch(`${API_URL}/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeNumber: staffForm.employeeNumber ? Number(staffForm.employeeNumber) : undefined,
          name: staffForm.name,
          phone: staffForm.phone,
          roleType: staffForm.roleType,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to create staff member')
        return
      }

      setStaffForm({
        employeeNumber: '',
        name: '',
        phone: '',
        roleType: 'Chef',
      })
      await refreshStaff()
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteStaff = async (employeeNumber: number) => {
    setError('')

    try {
      setLoading(true)
      const res = await fetch(`${API_URL}/staff/${employeeNumber}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to delete staff member')
        return
      }

      await refreshStaff()
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleSelectionConditionChange = (
    id: string,
    field: keyof Omit<SelectionCondition, 'id'>,
    value: string,
  ) => {
    setSelectionConditions((prev) => prev.map((condition) => {
      if (condition.id !== id) {
        return condition
      }

      return {
        ...condition,
        [field]: value,
      }
    }))
  }

  const handleAddSelectionCondition = () => {
    setSelectionConditions((prev) => [...prev, createSelectionCondition()])
  }

  const handleRemoveSelectionCondition = (id: string) => {
    setSelectionConditions((prev) => {
      if (prev.length === 1) {
        return prev
      }

      return prev.filter((condition) => condition.id !== id)
    })
  }

  const handleExecuteSelection = async () => {
    setError('')

    try {
      setLoading(true)
      const payload = {
        conditions: selectionConditions.map((condition) => ({
          field: condition.field,
          operator: condition.operator,
          value: condition.value,
          connector: condition.connector,
        })),
      }

      const res = await fetch(`${API_URL}/staff/selection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Failed to execute staff selection query')
        return
      }

      setSelectionResults(await res.json())
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <StaffManager
        staff={allStaff}
        formValues={staffForm}
        loading={loading}
        onFormChange={(field, value) => {
          setStaffForm((prev) => ({ ...prev, [field]: value }))
        }}
        onGenerateNumber={() => {
          setStaffForm((prev) => ({ ...prev, employeeNumber: generateRandomEmployeeNumber() }))
        }}
        onCreate={handleCreateStaff}
        onDelete={handleDeleteStaff}
        selectionConditions={selectionConditions}
        selectionResults={selectionResults}
        onSelectionConditionChange={handleSelectionConditionChange}
        onAddSelectionCondition={handleAddSelectionCondition}
        onRemoveSelectionCondition={handleRemoveSelectionCondition}
        onExecuteSelection={handleExecuteSelection}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
