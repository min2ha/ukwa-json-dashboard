import { useState } from 'react'
import { formatDate, getLicenceColor } from '../utils/dataLoader'

function SortIcon({ direction }) {
  if (!direction) {
    return (
      <svg className="w-4 h-4 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    )
  }
  return (
    <svg className="w-4 h-4 text-accent-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
    </svg>
  )
}

function Badge({ status }) {
  const colorMap = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
    neutral: 'badge-neutral',
  }
  const color = getLicenceColor(status)
  return <span className={`badge ${colorMap[color]}`}>{status}</span>
}

export default function DataTable({
  data,
  columns,
  searchable = true,
  sortable = true,
  pageSize = 20,
  onRowClick
}) {
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState(null)
  const [sortDirection, setSortDirection] = useState('asc')
  const [currentPage, setCurrentPage] = useState(1)

  // Filter data
  let filteredData = data
  if (search) {
    const lowerSearch = search.toLowerCase()
    filteredData = data.filter(row =>
      columns.some(col => {
        const value = row[col.field]
        return value && String(value).toLowerCase().includes(lowerSearch)
      })
    )
  }

  // Sort data
  if (sortField) {
    filteredData = [...filteredData].sort((a, b) => {
      let aVal = a[sortField] || ''
      let bVal = b[sortField] || ''
      if (typeof aVal === 'string') aVal = aVal.toLowerCase()
      if (typeof bVal === 'string') bVal = bVal.toLowerCase()
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
      return 0
    })
  }

  // Paginate
  const totalPages = Math.ceil(filteredData.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize)

  const handleSort = (field) => {
    if (!sortable) return
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const renderCell = (row, column) => {
    const value = row[column.field]

    if (column.render) {
      return column.render(value, row)
    }

    if (column.type === 'badge') {
      return <Badge status={value || 'Unknown'} />
    }

    if (column.type === 'date') {
      return formatDate(value)
    }

    if (column.type === 'link') {
      return value ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-primary hover:underline truncate block max-w-xs"
          onClick={(e) => e.stopPropagation()}
        >
          {value}
        </a>
      ) : '-'
    }

    if (column.type === 'boolean') {
      return value ? (
        <span className="text-green-400">Yes</span>
      ) : (
        <span className="text-dark-500">No</span>
      )
    }

    return value || '-'
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      {searchable && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setCurrentPage(1)
              }}
              className="input pl-10"
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <p className="text-dark-400 text-sm">
            {filteredData.length} results
          </p>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-dark-700">
        <table className="w-full">
          <thead>
            <tr className="bg-dark-800">
              {columns.map((column) => (
                <th
                  key={column.field}
                  className={`px-4 py-3 text-left text-sm font-semibold text-dark-300 uppercase tracking-wider ${
                    sortable ? 'cursor-pointer hover:bg-dark-700' : ''
                  }`}
                  onClick={() => handleSort(column.field)}
                  style={{ width: column.width }}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.label}</span>
                    {sortable && (
                      <SortIcon direction={sortField === column.field ? sortDirection : null} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-dark-400">
                  No data found
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={row['Record ID'] || row['Collection ID'] || idx}
                  className={`border-b border-dark-700 hover:bg-dark-800/50 transition-colors ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((column) => (
                    <td key={column.field} className="px-4 py-3 text-sm text-dark-200">
                      {renderCell(row, column)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-dark-400 text-sm">
            Showing {startIndex + 1} to {Math.min(startIndex + pageSize, filteredData.length)} of {filteredData.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-dark-300">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
