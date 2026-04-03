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

const STAFF_ROLES = ['Chef', 'Cashier', 'Driver']
const CONDITION_FIELDS: Array<{ value: ConditionField; label: string }> = [
  { value: 'employeeNumber', label: 'Employee Number' },
  { value: 'name', label: 'Name' },
  { value: 'phone', label: 'Phone' },
  { value: 'roleType', label: 'Role Type' },
]
const CONDITION_OPERATORS: ConditionOperator[] = [
  'equals',
  'not equals',
  'less than',
  'less than or equal to',
  'greater than',
  'greater than or equal to',
  'contains',
]
const CONDITION_CONNECTORS: ConditionConnector[] = ['and', 'or']

const formatConditionSummary = (condition: SelectionCondition) => {
  const fieldLabel = CONDITION_FIELDS.find((field) => field.value === condition.field)?.label || condition.field
  const prefix = condition.connector ? `${condition.connector.toUpperCase()} ` : ''
  const valueLabel = condition.value || '(empty)'
  return `${prefix}${fieldLabel} ${condition.operator} ${valueLabel}`
}

export default function StaffManager({
  staff,
  formValues,
  loading,
  onFormChange,
  onGenerateNumber,
  onCreate,
  onDelete,
  selectionConditions,
  selectionResults,
  onSelectionConditionChange,
  onAddSelectionCondition,
  onRemoveSelectionCondition,
  onExecuteSelection,
}: {
  staff: Staff[]
  formValues: StaffFormValues
  loading: boolean
  onFormChange: (field: keyof StaffFormValues, value: string) => void
  onGenerateNumber: () => void
  onCreate: (e: React.FormEvent) => Promise<void>
  onDelete: (employeeNumber: number) => Promise<void>
  selectionConditions: SelectionCondition[]
  selectionResults: Staff[] | null
  onSelectionConditionChange: (
    id: string,
    field: keyof Omit<SelectionCondition, 'id'>,
    value: string,
  ) => void
  onAddSelectionCondition: () => void
  onRemoveSelectionCondition: (id: string) => void
  onExecuteSelection: () => Promise<void>
}) {
  const selectionSummary = selectionConditions
    .map((condition, index) => {
      const text = formatConditionSummary(condition)
      return index === 0 ? text.replace(/^AND\s+|^OR\s+/, '') : text
    })
    .join(' ')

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

      <div className="mt-6 border-t border-gray-200 pt-6">
        <div className="flex items-center justify-between mb-3 gap-3">
          <p className="text-sm font-medium text-gray-700">Staff Selection Query</p>
          <button
            type="button"
            onClick={onAddSelectionCondition}
            disabled={loading}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 disabled:text-gray-400"
          >
            + Add Condition
          </button>
        </div>

        <div className="space-y-3">
          {selectionConditions.map((condition, index) => (
            <div key={condition.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <select
                value={condition.connector}
                onChange={(e) => onSelectionConditionChange(condition.id, 'connector', e.target.value)}
                disabled={loading || index === 0}
                className="sm:col-span-2 border border-gray-300 rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-50"
              >
                {CONDITION_CONNECTORS.map((connector) => (
                  <option key={connector} value={connector}>{connector}</option>
                ))}
              </select>
              <select
                value={condition.field}
                onChange={(e) => onSelectionConditionChange(condition.id, 'field', e.target.value)}
                disabled={loading}
                className="sm:col-span-3 border border-gray-300 rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                {CONDITION_FIELDS.map((field) => (
                  <option key={field.value} value={field.value}>{field.label}</option>
                ))}
              </select>
              <select
                value={condition.operator}
                onChange={(e) => onSelectionConditionChange(condition.id, 'operator', e.target.value)}
                disabled={loading}
                className="sm:col-span-2 border border-gray-300 rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                {CONDITION_OPERATORS.map((operator) => (
                  <option key={operator} value={operator}>{operator}</option>
                ))}
              </select>
              <input
                type="text"
                value={condition.value}
                onChange={(e) => onSelectionConditionChange(condition.id, 'value', e.target.value)}
                disabled={loading}
                placeholder="Value"
                className="sm:col-span-4 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => onRemoveSelectionCondition(condition.id)}
                disabled={loading || selectionConditions.length === 1}
                className="sm:col-span-1 text-red-600 hover:text-red-700 text-xs font-medium transition-colors disabled:text-red-300"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-gray-500">Current: {selectionSummary}</p>

        <div className="mt-3">
          <button
            type="button"
            onClick={onExecuteSelection}
            disabled={loading}
            className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          >
            Execute Selection
          </button>
        </div>

        {selectionResults && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Selection Results ({selectionResults.length})</p>
            {selectionResults.length === 0 ? (
              <p className="text-sm text-gray-400">No matching staff members.</p>
            ) : (
              <div className="space-y-2">
                {selectionResults.map((member) => (
                  <div
                    key={`selected-${member.employeeNumber}`}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 border border-gray-200 rounded-md px-3 py-2"
                  >
                    <span className="text-sm text-gray-900 font-medium">{member.name}</span>
                    <span className="text-xs text-gray-500">#{member.employeeNumber}</span>
                    <span className="text-xs text-gray-500">{member.phone}</span>
                    <span className="text-xs text-gray-500">{member.roleType}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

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
