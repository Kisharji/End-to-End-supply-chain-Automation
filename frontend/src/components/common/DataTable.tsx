import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  header: string
  width?: number | string
  align?: 'left' | 'right' | 'center'
  render?: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  keyField: keyof T
  emptyMessage?: string
  onRowClick?: (row: T) => void
  maxHeight?: number | string
  stickyHeader?: boolean
}

export function DataTable<T>({
  columns, rows, keyField, emptyMessage = 'No data available', onRowClick, maxHeight, stickyHeader,
}: DataTableProps<T>) {
  return (
    <div className="data-table-container" style={{ overflowY: maxHeight ? 'auto' : undefined, maxHeight }}>
      <table className="data-table">
        <thead style={stickyHeader ? { position: 'sticky', top: 0, zIndex: 1 } : undefined}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  width: col.width,
                  textAlign: col.align ?? 'left',
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{
                  padding: '32px',
                  textAlign: 'center',
                  color: 'var(--color-text-muted)',
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={String(row[keyField])}
                onClick={() => onRowClick?.(row)}
                style={onRowClick ? { cursor: 'pointer' } : undefined}
                className={onRowClick ? 'hover:bg-[var(--color-bg-hover)] transition-colors' : ''}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={{
                      textAlign: col.align ?? 'left',
                      width: col.width,
                    }}
                  >
                    {col.render ? col.render(row) : String((row as any)[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
