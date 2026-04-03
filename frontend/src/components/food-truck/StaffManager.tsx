type Staff = {
  employeeNumber: number
  name: string
  phone: string
  roleType: string
}

type StaffFormValues = {
  employeeNumber: string
  name: string
  phone: string
  roleType: string
}

const STAFF_ROLES = ['Chef', 'Cashier', 'Driver']

export default function StaffManager({
  staff,
  formValues,
  loading,
  onFormChange,
  onGenerateNumber,
  onCreate,
  onDelete,
}: {
  staff: Staff[]
  formValues: StaffFormValues
  loading: boolean
  onFormChange: (field: keyof StaffFormValues, value: string) => void
  onGenerateNumber: () => void
  onCreate: (e: React.FormEvent) => Promise<void>
  onDelete: (employeeNumber: number) => Promise<void>
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Staff Management</h2>

      <form onSubmit={onCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Employee Number (optional)"
            value={formValues.employeeNumber}
            onChange={(e) => onFormChange('employeeNumber', e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent flex-1"
          />
          <button
            type="button"
            onClick={onGenerateNumber}
            disabled={loading}
            className="border border-gray-300 rounded-md px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:text-gray-400"
          >
            Generate
          </button>
        </div>
        <input
          type="text"
          placeholder="Name"
          value={formValues.name}
          onChange={(e) => onFormChange('name', e.target.value)}
          required
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <input
          type="text"
          placeholder="Phone"
          value={formValues.phone}
          onChange={(e) => onFormChange('phone', e.target.value)}
          required
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <select
          value={formValues.roleType}
          onChange={(e) => onFormChange('roleType', e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          {STAFF_ROLES.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          >
            Add Staff Member
          </button>
        </div>
      </form>

      <div className="mt-6">
        <p className="text-sm font-medium text-gray-700 mb-2">All Staff</p>
        {staff.length === 0 ? (
          <p className="text-sm text-gray-400">No staff members yet.</p>
        ) : (
          <div className="space-y-2">
            {staff.map((member) => (
              <div
                key={member.employeeNumber}
                className="flex flex-col sm:flex-row sm:items-center gap-2 border border-gray-200 rounded-md px-3 py-2"
              >
                <span className="text-sm text-gray-900 font-medium">{member.name}</span>
                <span className="text-xs text-gray-500">#{member.employeeNumber}</span>
                <span className="text-xs text-gray-500">{member.phone}</span>
                <span className="text-xs text-gray-500">{member.roleType}</span>
                <button
                  onClick={() => onDelete(member.employeeNumber)}
                  disabled={loading}
                  className="text-red-600 hover:text-red-700 text-xs font-medium transition-colors sm:ml-auto disabled:text-red-300"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
