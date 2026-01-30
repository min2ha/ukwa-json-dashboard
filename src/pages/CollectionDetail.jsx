import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import DataTable from '../components/DataTable'
import HierarchyTree from '../components/HierarchyTree'
import { getAllTargets, getAllSubsections, getCollectionStats, countTargets } from '../utils/dataLoader'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

const chartColors = [
  'rgba(59, 130, 246, 0.8)',
  'rgba(139, 92, 246, 0.8)',
  'rgba(16, 185, 129, 0.8)',
  'rgba(245, 158, 11, 0.8)',
  'rgba(239, 68, 68, 0.8)',
  'rgba(6, 182, 212, 0.8)',
  'rgba(236, 72, 153, 0.8)',
]

function BackIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
  )
}

function HierarchyIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
    </svg>
  )
}

export default function CollectionDetail({ collections }) {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('overview')
  const [showHierarchy, setShowHierarchy] = useState(true)

  const collection = useMemo(() => {
    return collections.find(c => c['Collection ID'] === Number(id))
  }, [collections, id])

  const stats = useMemo(() => {
    if (!collection) return null
    return getCollectionStats(collection)
  }, [collection])

  const targets = useMemo(() => {
    if (!collection) return []
    return getAllTargets(collection)
  }, [collection])

  const subsections = useMemo(() => {
    if (!collection) return []
    return getAllSubsections(collection)
  }, [collection])

  const licenceChartData = useMemo(() => {
    if (!stats) return null
    return {
      labels: Object.keys(stats.licenceStats),
      datasets: [{
        data: Object.values(stats.licenceStats),
        backgroundColor: chartColors,
        borderColor: 'rgba(15, 23, 42, 1)',
        borderWidth: 2,
      }]
    }
  }, [stats])

  const frequencyChartData = useMemo(() => {
    if (!stats) return null
    const sorted = Object.entries(stats.frequencyStats).sort((a, b) => b[1] - a[1])
    return {
      labels: sorted.map(([k]) => k),
      datasets: [{
        label: 'Count',
        data: sorted.map(([, v]) => v),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      }]
    }
  }, [stats])

  const targetColumns = [
    { field: 'Title of Target', label: 'Title', width: '25%' },
    { field: 'Primary Seed', label: 'URL', type: 'link', width: '20%' },
    { field: 'Licence Status', label: 'Licence', type: 'badge', width: '12%' },
    { field: 'Crawl Frequency', label: 'Frequency', width: '10%' },
    { field: 'Depth', label: 'Depth', width: '10%' },
    { field: 'Language', label: 'Lang', width: '8%' },
    { field: 'Date Created', label: 'Created', type: 'date', width: '10%' },
  ]

  const subsectionColumns = [
    { field: 'Collection or Subsection Name', label: 'Name', width: '30%' },
    { field: 'Collection ID', label: 'ID', width: '10%' },
    { field: 'fullPath', label: 'Path', width: '35%' },
    {
      field: 'targets',
      label: 'Targets',
      width: '15%',
      render: (_, row) => countTargets(row)
    },
  ]

  if (!collection) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-dark-400 text-lg">Collection not found</p>
          <Link to="/collections" className="text-accent-primary hover:underline mt-2 inline-block">
            Back to Collections
          </Link>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'hierarchy', label: 'Hierarchy View' },
    { id: 'targets', label: `Targets (${targets.length})` },
    { id: 'subsections', label: `Subsections (${subsections.length})` },
    { id: 'fields', label: 'All Fields' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link
            to="/collections"
            className="p-2 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors text-dark-400 hover:text-dark-100"
          >
            <BackIcon className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-dark-50">
              {collection['Collection or Subsection Name']}
            </h1>
            <p className="text-dark-400 mt-1">
              Collection ID: {collection['Collection ID']} | {collection['Main Collection or Subsection']}
            </p>
          </div>
        </div>

        {/* Toggle Hierarchy Panel (for overview tab) */}
        {activeTab === 'overview' && (
          <button
            onClick={() => setShowHierarchy(!showHierarchy)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              showHierarchy
                ? 'bg-accent-primary text-white'
                : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
            }`}
          >
            <HierarchyIcon className="w-5 h-5" />
            <span className="hidden sm:inline">
              {showHierarchy ? 'Hide Hierarchy' : 'Show Hierarchy'}
            </span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-dark-700 overflow-x-auto scrollbar-thin">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-accent-primary text-accent-primary'
                : 'border-transparent text-dark-400 hover:text-dark-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className={`grid gap-6 ${showHierarchy ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
          {/* Left Column - Stats and Charts */}
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="card text-center">
                <p className="text-3xl font-bold text-accent-primary">{stats.totalTargets}</p>
                <p className="text-dark-400 text-sm mt-1">Total Targets</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-accent-secondary">{stats.totalSubsections}</p>
                <p className="text-dark-400 text-sm mt-1">Subsections</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-accent-success">
                  {stats.licenceStats['GRANTED'] || 0}
                </p>
                <p className="text-dark-400 text-sm mt-1">Granted Licences</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-accent-warning">
                  {Object.keys(stats.languageStats).length}
                </p>
                <p className="text-dark-400 text-sm mt-1">Languages</p>
              </div>
            </div>

            {/* Charts */}
            <div className="card">
              <h3 className="card-header">Licence Status Distribution</h3>
              <div className="h-64">
                {licenceChartData && (
                  <Doughnut
                    data={licenceChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'right',
                          labels: { color: 'rgba(226, 232, 240, 0.8)' }
                        }
                      }
                    }}
                  />
                )}
              </div>
            </div>

            <div className="card">
              <h3 className="card-header">Crawl Frequency</h3>
              <div className="h-64">
                {frequencyChartData && (
                  <Bar
                    data={frequencyChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        x: { ticks: { color: 'rgba(148, 163, 184, 0.8)' }, grid: { color: 'rgba(51, 65, 85, 0.5)' } },
                        y: { ticks: { color: 'rgba(148, 163, 184, 0.8)' }, grid: { color: 'rgba(51, 65, 85, 0.5)' } }
                      }
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Hierarchy Tree */}
          {showHierarchy && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="card-header mb-0">Collection Hierarchy</h3>
                <span className="text-xs text-dark-500">Scroll & zoom to explore</span>
              </div>
              <HierarchyTree collection={collection} />
            </div>
          )}
        </div>
      )}

      {activeTab === 'hierarchy' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="card-header mb-0">Full Collection Hierarchy</h3>
              <p className="text-dark-400 text-sm mt-1">
                Interactive tree view showing all subsections and targets
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm text-dark-400">
              <span>{stats.totalSubsections} subsections</span>
              <span>{stats.totalTargets} targets</span>
            </div>
          </div>
          <div className="min-h-[600px]">
            <HierarchyTree collection={collection} height={700} />
          </div>
        </div>
      )}

      {activeTab === 'targets' && (
        <DataTable
          data={targets}
          columns={targetColumns}
          pageSize={25}
        />
      )}

      {activeTab === 'subsections' && (
        <DataTable
          data={subsections}
          columns={subsectionColumns}
          pageSize={25}
        />
      )}

      {activeTab === 'fields' && (
        <div className="card">
          <h3 className="card-header">Collection Metadata</h3>
          <div className="space-y-4">
            {Object.entries(collection)
              .filter(([key]) => !['subsections', 'targets', 'fileName', 'slug'].includes(key))
              .map(([key, value]) => (
                <div key={key} className="flex flex-col sm:flex-row sm:items-start gap-2 p-3 rounded bg-dark-800">
                  <span className="text-dark-400 font-medium sm:w-48 flex-shrink-0">{key}</span>
                  <span className="text-dark-200 break-all">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
          </div>

          {targets.length > 0 && (
            <div className="mt-8">
              <h3 className="card-header">Target Fields Structure</h3>
              <p className="text-dark-400 text-sm mb-4">All fields available in target records:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {Object.keys(targets[0]).map(field => (
                  <div key={field} className="p-2 rounded bg-dark-800 text-dark-300 text-sm">
                    {field}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
