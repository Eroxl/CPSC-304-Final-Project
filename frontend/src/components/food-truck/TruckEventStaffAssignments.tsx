import {
  formatDisplayAddress,
  formatDisplayDate,
  formatEventTimeRange,
} from '@/components/shared/displayFormatters'

type Staff = {
  employeeNumber: number
  name: string
  roleType: string
}

type TruckEvent = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

export default function TruckEventStaffAssignments({
  events,
  assignedStaffByEvent,
  allStaff,
  selectedStaffByEvent,
  loading,
  onSelectedStaffChange,
  onAssign,
  onUnassign,
}: {
  events: TruckEvent[]
  assignedStaffByEvent: Record<string, Staff[]>
  allStaff: Staff[]
  selectedStaffByEvent: Record<string, string>
  loading: boolean
  onSelectedStaffChange: (eventName: string, employeeNumber: string) => void
  onAssign: (e: React.FormEvent, eventName: string) => Promise<void>
  onUnassign: (eventName: string, employeeNumber: number) => Promise<void>
}) {
  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Assigned Events</h2>
        <p className="text-sm text-gray-400">This truck is not assigned to any events yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {events.map((event) => {
        const assignedStaff = assignedStaffByEvent[event.name] || []
        const assignedIds = new Set(assignedStaff.map((staff) => staff.employeeNumber))
        const availableStaff = allStaff.filter((staff) => !assignedIds.has(staff.employeeNumber))

        return (
          <div key={event.name} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
              <h3 className="text-base font-medium text-gray-900">{event.name}</h3>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {formatDisplayDate(event.date)}
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {formatEventTimeRange(event.startTime, event.endTime)}
              </span>
              <span className="text-xs text-gray-500 sm:ml-auto">{formatDisplayAddress(event.address)}</span>
            </div>

            <form onSubmit={(e) => onAssign(e, event.name)} className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedStaffByEvent[event.name] || ''}
                onChange={(e) => onSelectedStaffChange(event.name, e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white flex-1"
              >
                <option value="">Select a staff member...</option>
                {availableStaff.map((staff) => (
                  <option key={staff.employeeNumber} value={staff.employeeNumber}>
                    {staff.name} ({staff.roleType})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={loading || availableStaff.length === 0}
                className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors disabled:bg-blue-300"
              >
                Assign Staff
              </button>
            </form>

            {availableStaff.length === 0 && (
              <p className="mt-3 text-sm text-gray-500">All staff members are already assigned to this event for this truck.</p>
            )}

            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Assigned Staff</p>
              {assignedStaff.length === 0 ? (
                <p className="text-sm text-gray-400">No staff assigned yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {assignedStaff.map((staff) => (
                    <span
                      key={staff.employeeNumber}
                      className="inline-flex items-center gap-2 text-xs bg-gray-100 text-gray-700 rounded-full px-3 py-1"
                    >
                      {staff.name}
                      <span className="text-gray-500">({staff.roleType})</span>
                      <button
                        onClick={() => onUnassign(event.name, staff.employeeNumber)}
                        disabled={loading}
                        className="text-red-600 hover:text-red-700 font-medium transition-colors disabled:text-red-300"
                      >
                        Remove
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
