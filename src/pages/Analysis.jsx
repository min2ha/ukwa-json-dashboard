import { useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js'
import { Bar, Doughnut, Pie } from 'react-chartjs-2'
import { countTargets, countSubsections, getAllTargets, getCollectionStats } from '../utils/dataLoader'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
)

const chartColors = {
  primary: 'rgba(59, 130, 246, 0.8)',
  secondary: 'rgba(139, 92, 246, 0.8)',
  success: 'rgba(16, 185, 129, 0.8)',
  warning: 'rgba(245, 158, 11, 0.8)',
  danger: 'rgba(239, 68, 68, 0.8)',
  info: 'rgba(6, 182, 212, 0.8)',
  pink: 'rgba(236, 72, 153, 0.8)',
  indigo: 'rgba(99, 102, 241, 0.8)',
  teal: 'rgba(20, 184, 166, 0.8)',
  orange: 'rgba(249, 115, 22, 0.8)',
  lime: 'rgba(132, 204, 22, 0.8)',
}

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: 'rgba(226, 232, 240, 0.8)',
        font: { size: 12 }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      titleColor: '#fff',
      bodyColor: 'rgba(226, 232, 240, 0.8)',
      borderColor: 'rgba(71, 85, 105, 0.5)',
      borderWidth: 1,
    }
  },
  scales: {
    x: {
      ticks: { color: 'rgba(148, 163, 184, 0.8)' },
      grid: { color: 'rgba(51, 65, 85, 0.5)' }
    },
    y: {
      ticks: { color: 'rgba(148, 163, 184, 0.8)' },
      grid: { color: 'rgba(51, 65, 85, 0.5)' }
    }
  }
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right',
      labels: {
        color: 'rgba(226, 232, 240, 0.8)',
        font: { size: 11 },
        padding: 15
      }
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      titleColor: '#fff',
      bodyColor: 'rgba(226, 232, 240, 0.8)',
    }
  }
}

export default function Analysis({ collections }) {
  // Collection and Subsection counts
  const collectionData = useMemo(() => {
    const labels = collections.map(c => {
      const name = c['Collection or Subsection Name']
      return name.length > 25 ? name.substring(0, 25) + '...' : name
    })

    const targetCounts = collections.map(c => countTargets(c))
    const subsectionCounts = collections.map(c => countSubsections(c))

    return {
      labels,
      datasets: [
        {
          label: 'Targets',
          data: targetCounts,
          backgroundColor: chartColors.primary,
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
        },
        {
          label: 'Subsections',
          data: subsectionCounts,
          backgroundColor: chartColors.secondary,
          borderColor: 'rgba(139, 92, 246, 1)',
          borderWidth: 1,
        }
      ]
    }
  }, [collections])

  // Licence status distribution
  const licenceData = useMemo(() => {
    const counts = {}
    for (const collection of collections) {
      const stats = getCollectionStats(collection)
      for (const [status, count] of Object.entries(stats.licenceStats)) {
        counts[status] = (counts[status] || 0) + count
      }
    }

    const colorMap = {
      'GRANTED': chartColors.success,
      'PENDING': chartColors.warning,
      'QUEUED': chartColors.info,
      'NOT_INITIATED': chartColors.secondary,
      'REFUSED': chartColors.danger,
    }

    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: Object.keys(counts).map(k => colorMap[k] || chartColors.primary),
        borderColor: 'rgba(15, 23, 42, 1)',
        borderWidth: 2,
      }]
    }
  }, [collections])

  // Crawl frequency distribution
  const frequencyData = useMemo(() => {
    const counts = {}
    for (const collection of collections) {
      const stats = getCollectionStats(collection)
      for (const [freq, count] of Object.entries(stats.frequencyStats)) {
        counts[freq] = (counts[freq] || 0) + count
      }
    }

    const colors = Object.values(chartColors)

    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: Object.keys(counts).map((_, i) => colors[i % colors.length]),
        borderColor: 'rgba(15, 23, 42, 1)',
        borderWidth: 2,
      }]
    }
  }, [collections])

  // Targets per collection (horizontal bar)
  const targetsPerCollection = useMemo(() => {
    const sorted = [...collections]
      .map(c => ({
        name: c['Collection or Subsection Name'],
        count: countTargets(c)
      }))
      .sort((a, b) => b.count - a.count)

    return {
      labels: sorted.map(c => c.name.length > 30 ? c.name.substring(0, 30) + '...' : c.name),
      datasets: [{
        label: 'Target Count',
        data: sorted.map(c => c.count),
        backgroundColor: sorted.map((_, i) => {
          const colors = [chartColors.primary, chartColors.secondary, chartColors.success, chartColors.warning, chartColors.info]
          return colors[i % colors.length]
        }),
        borderColor: 'rgba(15, 23, 42, 1)',
        borderWidth: 1,
      }]
    }
  }, [collections])

  // Summary stats
  const summaryStats = useMemo(() => {
    let totalTargets = 0
    let totalSubsections = 0
    let allTargets = []

    for (const collection of collections) {
      totalTargets += countTargets(collection)
      totalSubsections += countSubsections(collection)
      allTargets = [...allTargets, ...getAllTargets(collection)]
    }

    const licenceBreakdown = {}
    const frequencyBreakdown = {}

    for (const target of allTargets) {
      const licence = target['Licence Status'] || 'Unknown'
      licenceBreakdown[licence] = (licenceBreakdown[licence] || 0) + 1

      const freq = target['Crawl Frequency'] || 'Unknown'
      frequencyBreakdown[freq] = (frequencyBreakdown[freq] || 0) + 1
    }

    return {
      totalCollections: collections.length,
      totalTargets,
      totalSubsections,
      avgTargetsPerCollection: Math.round(totalTargets / collections.length),
      licenceBreakdown,
      frequencyBreakdown
    }
  }, [collections])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-50">Analysis</h1>
        <p className="text-dark-400 mt-1">Visual breakdown of collection data</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-accent-primary">{summaryStats.totalCollections}</p>
          <p className="text-dark-400 text-sm mt-1">Collections</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-accent-secondary">{summaryStats.totalTargets.toLocaleString()}</p>
          <p className="text-dark-400 text-sm mt-1">Total Targets</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-accent-success">{summaryStats.totalSubsections}</p>
          <p className="text-dark-400 text-sm mt-1">Subsections</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-accent-warning">{summaryStats.avgTargetsPerCollection.toLocaleString()}</p>
          <p className="text-dark-400 text-sm mt-1">Avg Targets/Collection</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Collection & Subsection Counts */}
        <div className="card">
          <h2 className="card-header">Collections: Targets vs Subsections</h2>
          <div className="h-80">
            <Bar data={collectionData} options={chartOptions} />
          </div>
        </div>

        {/* Targets per Collection */}
        <div className="card">
          <h2 className="card-header">Target Distribution by Collection</h2>
          <div className="h-80">
            <Bar
              data={targetsPerCollection}
              options={{
                ...chartOptions,
                indexAxis: 'y',
                plugins: {
                  ...chartOptions.plugins,
                  legend: { display: false }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Licence Status */}
        <div className="card">
          <h2 className="card-header">Licence Status Distribution</h2>
          <div className="h-72">
            <Doughnut data={licenceData} options={doughnutOptions} />
          </div>
        </div>

        {/* Crawl Frequency */}
        <div className="card">
          <h2 className="card-header">Crawl Frequency Distribution</h2>
          <div className="h-72">
            <Pie data={frequencyData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Breakdown Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Licence Breakdown */}
        <div className="card">
          <h2 className="card-header">Licence Status Breakdown</h2>
          <div className="space-y-2">
            {Object.entries(summaryStats.licenceBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([status, count]) => (
                <div key={status} className="flex items-center justify-between p-2 rounded bg-dark-800">
                  <span className="text-dark-200">{status}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-dark-700 rounded-full h-2">
                      <div
                        className="bg-accent-primary h-2 rounded-full"
                        style={{ width: `${(count / summaryStats.totalTargets) * 100}%` }}
                      />
                    </div>
                    <span className="text-dark-300 text-sm w-16 text-right">
                      {count.toLocaleString()}
                    </span>
                    <span className="text-dark-500 text-sm w-12 text-right">
                      {((count / summaryStats.totalTargets) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Frequency Breakdown */}
        <div className="card">
          <h2 className="card-header">Crawl Frequency Breakdown</h2>
          <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-thin">
            {Object.entries(summaryStats.frequencyBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([freq, count]) => (
                <div key={freq} className="flex items-center justify-between p-2 rounded bg-dark-800">
                  <span className="text-dark-200">{freq}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-dark-700 rounded-full h-2">
                      <div
                        className="bg-accent-secondary h-2 rounded-full"
                        style={{ width: `${(count / summaryStats.totalTargets) * 100}%` }}
                      />
                    </div>
                    <span className="text-dark-300 text-sm w-16 text-right">
                      {count.toLocaleString()}
                    </span>
                    <span className="text-dark-500 text-sm w-12 text-right">
                      {((count / summaryStats.totalTargets) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
