import { ReactNode } from 'react'

type TableColumn<T> = {
  id: string
  header: ReactNode
  render: (row: T) => ReactNode
  headerClassName?: string
  cellClassName?: string
}

type DataTableProps<T> = {
  data: T[]
  columns: TableColumn<T>[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  rowClassName?: string
  emptyMessage: string
}

export default function DataTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  rowClassName = 'border-b border-gray-100 last:border-0',
  emptyMessage,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return <p className="px-6 py-8 text-gray-400 text-sm text-center">{emptyMessage}</p>
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-gray-200 text-left text-gray-500 text-xs uppercase tracking-wide">
          {columns.map((column) => (
            <th
              key={column.id}
              className={`px-6 py-3 font-medium ${column.headerClassName ?? ''}`.trim()}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`${rowClassName} ${onRowClick ? 'hover:bg-gray-50 transition-colors cursor-pointer' : ''}`.trim()}
          >
            {columns.map((column) => (
              <td
                key={column.id}
                className={`px-6 py-3 ${column.cellClassName ?? ''}`.trim()}
              >
                {column.render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
