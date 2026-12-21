'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Search } from 'lucide-react'

type SearchableTableClientProps = {
  entries: Array<{ searchText: string; renderedRow: ReactNode }>
  headers: ReactNode[]
  emptyText: string
  placeholder: string
  tableClassName: string
}

export function SearchableTableClient({
  entries,
  headers,
  emptyText,
  placeholder,
  tableClassName,
}: SearchableTableClientProps) {
  const [search, setSearch] = useState('')
  const visibleEntries = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return entries
    return entries.filter((entry) => entry.searchText.includes(query))
  }, [entries, search])

  return (
    <div>
      <div className="admin-crud-toolbar mb-3 flex items-center justify-between gap-3 max-768:items-stretch">
        <label className="admin-crud-search [width:min(380px,_100%)] h-10 flex items-center gap-2 py-0 px-3 border border-tone-d9d7d0 rounded-radius-8px bg-white text-tone-69716d">
          <Search size={16} aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
          />
        </label>
      </div>
      <div className="dash-table-wrap bg-white border border-tone-e2e0d8 rounded-radius-8px overflow-hidden max-768:overflow-x-auto">
        <table className={tableClassName}>
          <thead>
            <tr>{headers.map((header, index) => <th key={`header-${index}`}>{header}</th>)}</tr>
          </thead>
          <tbody>
            {visibleEntries.map((entry) => entry.renderedRow)}
            {visibleEntries.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="data-table-empty text-center text-tone-69716d p-8">{emptyText}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
