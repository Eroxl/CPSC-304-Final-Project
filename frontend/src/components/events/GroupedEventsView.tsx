import { formatDisplayDate, formatEventTimeRange } from '@/components/shared/displayFormatters'

type Staff = {
  employeeNumber: number
  name: string
  roleType: string
}

type TruckEventStaff = {
  licensePlateNumber: string
  truckName: string
  eventCount: number
  events: {
    eventName: string
    date: string
    startTime: string
    endTime: string
    staffCount: number
    staff: Staff[]
  }[]
}

export default function GroupedEventsView({ grouped }: { grouped: TruckEventStaff[] }) {
  if (grouped.length === 0) {
    return (
      <p className="px-6 py-8 text-gray-400 text-sm text-center">
        No trucks match the current filters.
      </p>
    )
  }

  return (
    <div>
      {grouped.map((truck) => (
        <div key={truck.licensePlateNumber}>
          <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800">{truck.truckName}</span>
            <span className="font-mono text-xs text-gray-400">{truck.licensePlateNumber}</span>
            <span className="text-xs text-gray-500 ml-auto">
              {truck.eventCount} event{truck.eventCount !== 1 ? 's' : ''}
            </span>
          </div>
          {truck.events.map((event) => (
            <div key={event.eventName} className="border-b border-gray-100 last:border-0">
              <div className="px-6 py-2 pl-10 flex items-center gap-3 bg-white">
                <span className="text-sm font-medium text-gray-700">{event.eventName}</span>
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {formatDisplayDate(event.date)}
                </span>
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {formatEventTimeRange(event.startTime, event.endTime)}
                </span>
                <span className="text-xs text-gray-500 ml-auto">{event.staffCount} staff</span>
              </div>
              {event.staff.length > 0 && (
                <div className="px-6 pl-14 pb-2">
                  <div className="flex flex-wrap gap-2">
                    {event.staff.map((s) => (
                      <span
                        key={s.employeeNumber}
                        className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 rounded-full px-2.5 py-1"
                      >
                        {s.name}
                        <span className="text-gray-400">({s.roleType})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
