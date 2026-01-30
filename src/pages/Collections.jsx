import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import DataTable from '../components/DataTable'
import { countTargets, countSubsections, getAllTargets } from '../utils/dataLoader'

export default function Collections({ collections }) {
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState('collections') // 'collections' | 'targets'
  const [selectedCollection, setSelectedCollection] = useState(null)

  const collectionData = useMemo(() => {
    return collections.map(c => ({
      ...c,
      targetCount: countTargets(c),
      subsectionCount: countSubsections(c),
      directTargets: c.targets?.length || 0
    }))
  }, [collections])

  const allTargets = useMemo(() => {
    let targets = []
    for (const collection of collections) {
      const collectionTargets = getAllTargets(collection).map(t => ({
        ...t,
        collectionName: collection['Collection or Subsection Name'],
        collectionId: collection['Collection ID']
      }))
      targets = [...targets, ...collectionTargets]
    }
    return targets
  }, [collections])

  const filteredTargets = useMemo(() => {
    if (!selectedCollection) return allTargets
    return allTargets.filter(t => t.collectionId === selectedCollection)
  }, [allTargets, selectedCollection])

  const collectionColumns = [
    { field: 'Collection or Subsection Name', label: 'Collection Name', width: '30%' },
    { field: 'Collection ID', label: 'ID', width: '10%' },
    { field: 'Main Collection or Subsection', label: 'Type', width: '15%' },
    { field: 'subsectionCount', label: 'Subsections', width: '15%' },
    { field: 'targetCount', label: 'Total Targets', width: '15%' },
    { field: 'directTargets', label: 'Direct Targets', width: '15%' },
  ]

  const targetColumns = [
    { field: 'Title of Target', label: 'Title', width: '25%' },
    { field: 'Primary Seed', label: 'URL', type: 'link', width: '20%' },
    { field: 'Licence Status', label: 'Licence', type: 'badge', width: '12%' },
    { field: 'Crawl Frequency', label: 'Frequency', width: '12%' },
    { field: 'Language', label: 'Lang', width: '8%' },
    { field: 'Date Created', label: 'Created', type: 'date', width: '12%' },
    { field: 'collectionName', label: 'Collection', width: '15%' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-50">Collections</h1>
          <p className="text-dark-400 mt-1">
            {viewMode === 'collections'
              ? `${collections.length} collections available`
              : `${filteredTargets.length} targets${selectedCollection ? ' (filtered)' : ''}`
            }
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 bg-dark-800 rounded-lg p-1">
          <button
            onClick={() => setViewMode('collections')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'collections'
                ? 'bg-accent-primary text-white'
                : 'text-dark-300 hover:text-dark-100'
            }`}
          >
            Collections
          </button>
          <button
            onClick={() => setViewMode('targets')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'targets'
                ? 'bg-accent-primary text-white'
                : 'text-dark-300 hover:text-dark-100'
            }`}
          >
            All Targets
          </button>
        </div>
      </div>

      {/* Collection Filter for Targets View */}
      {viewMode === 'targets' && (
        <div className="flex items-center gap-4">
          <label className="text-dark-300 text-sm">Filter by collection:</label>
          <select
            value={selectedCollection || ''}
            onChange={(e) => setSelectedCollection(e.target.value ? Number(e.target.value) : null)}
            className="input max-w-xs"
          >
            <option value="">All Collections</option>
            {collections.map(c => (
              <option key={c['Collection ID']} value={c['Collection ID']}>
                {c['Collection or Subsection Name']}
              </option>
            ))}
          </select>
          {selectedCollection && (
            <button
              onClick={() => setSelectedCollection(null)}
              className="text-accent-primary text-sm hover:underline"
            >
              Clear filter
            </button>
          )}
        </div>
      )}

      {/* Data Table */}
      {viewMode === 'collections' ? (
        <DataTable
          data={collectionData}
          columns={collectionColumns}
          pageSize={20}
          onRowClick={(row) => navigate(`/collections/${row['Collection ID']}`)}
        />
      ) : (
        <DataTable
          data={filteredTargets}
          columns={targetColumns}
          pageSize={25}
        />
      )}
    </div>
  )
}
