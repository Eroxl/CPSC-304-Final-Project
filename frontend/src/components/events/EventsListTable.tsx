import DataTable from '@/components/shared/DataTable'

type Event = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

export default function EventsListTable({
  events,
  onDelete,
  onEventClick,
}: {
  events: Event[]
  onDelete: (eventName: string) => void
  onEventClick: (eventName: string) => void
}) {
  return (
    <DataTable
      data={events}
      rowKey={(event) => event.name}
      onRowClick={(event) => onEventClick(event.name)}
      emptyMessage="No events yet. Create one above!"
      columns={[
        {
          id: 'name',
          header: 'Name',
          cellClassName: 'text-gray-900',
          render: (event) => event.name,
        },
        {
          id: 'address',
          header: 'Address',
          cellClassName: 'text-gray-600',
          render: (event) => event.address,
        },
        {
          id: 'date',
          header: 'Date',
          cellClassName: 'text-gray-600',
          render: (event) => event.date,
        },
        {
          id: 'time',
          header: 'Time',
          cellClassName: 'text-gray-600',
          render: (event) => `${event.startTime} - ${event.endTime}`,
        },
        {
          id: 'actions',
          header: '',
          headerClassName: 'text-right',
          cellClassName: 'text-right',
          render: (event) => (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(event.name)
              }}
              className="text-red-600 hover:text-red-700 text-xs font-medium transition-colors"
            >
              Delete
            </button>
          ),
        },
      ]}
    />
  )
}
