import type { ReactNode } from 'react'
import { SearchableTableClient } from './searchable-table-client'

type SearchableTableProps<TRow extends object> = {
  rows: TRow[]
  searchFields: Array<(row: TRow) => unknown>
  headers: ReactNode[]
  renderRow: (row: TRow) => ReactNode
  emptyText: string
  placeholder?: string
  tableClassName?: string
}

export function SearchableTable<TRow extends object>({
  rows,
  searchFields,
  headers,
  renderRow,
  emptyText,
  placeholder = 'البحث...',
  tableClassName = 'dash-table',
}: SearchableTableProps<TRow>) {
  const entries = rows.map((row) => ({
    searchText: searchFields
      .map((getField) => getField(row))
      .filter((value) => value !== null && value !== undefined)
      .map(String)
      .join(' ')
      .toLowerCase(),
    renderedRow: renderRow(row),
  }))

  return (
    <SearchableTableClient
      entries={entries}
      headers={headers}
      emptyText={emptyText}
      placeholder={placeholder}
      tableClassName={tableClassName}
    />
  )
}
