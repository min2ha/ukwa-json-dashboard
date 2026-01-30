import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import { countTargets, countSubsections, getAllTargets } from '../utils/dataLoader'

function CollectionIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  )
}

function TargetIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )
}

function SubsectionIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  )
}

function LicenceIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  )
}

export default function Dashboard({ collections }) {
  const stats = useMemo(() => {
    let totalTargets = 0
    let totalSubsections = 0
    let grantedLicences = 0
    let allTargets = []

    for (const collection of collections) {
      totalTargets += countTargets(collection)
      totalSubsections += countSubsections(collection)
      const targets = getAllTargets(collection)
      allTargets = [...allTargets, ...targets]
    }

    grantedLicences = allTargets.filter(t => t['Licence Status'] === 'GRANTED').length

    return {
      totalCollections: collections.length,
      totalTargets,
      totalSubsections,
      grantedLicences
    }
  }, [collections])

  const recentCollections = useMemo(() => {
    return collections
      .map(c => ({
        ...c,
        targetCount: countTargets(c),
        subsectionCount: countSubsections(c)
      }))
      .sort((a, b) => b.targetCount - a.targetCount)
      .slice(0, 5)
  }, [collections])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-50">Dashboard</h1>
        <p className="text-dark-400 mt-1">Overview of your JSON collections</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Collections"
          value={stats.totalCollections}
          icon={CollectionIcon}
          color="primary"
        />
        <StatCard
          title="Total Targets"
          value={stats.totalTargets}
          icon={TargetIcon}
          color="secondary"
        />
        <StatCard
          title="Subsections"
          value={stats.totalSubsections}
          icon={SubsectionIcon}
          color="success"
        />
        <StatCard
          title="Granted Licences"
          value={stats.grantedLicences}
          icon={LicenceIcon}
          color="warning"
        />
      </div>

      {/* Collections Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Collections */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-dark-100">Top Collections by Targets</h2>
            <Link to="/collections" className="text-accent-primary text-sm hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentCollections.map((collection, idx) => (
              <Link
                key={collection['Collection ID']}
                to={`/collections/${collection['Collection ID']}`}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent-primary/20 text-accent-primary flex items-center justify-center font-semibold text-sm">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="text-dark-100 font-medium truncate max-w-xs">
                      {collection['Collection or Subsection Name']}
                    </p>
                    <p className="text-dark-500 text-sm">
                      {collection.subsectionCount} subsections
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-dark-100 font-semibold">{collection.targetCount.toLocaleString()}</p>
                  <p className="text-dark-500 text-sm">targets</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-100 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/collections"
              className="p-4 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors text-center"
            >
              <CollectionIcon className="w-8 h-8 mx-auto text-accent-primary mb-2" />
              <p className="text-dark-100 font-medium">Browse Collections</p>
              <p className="text-dark-500 text-sm mt-1">View all collections</p>
            </Link>
            <Link
              to="/analysis"
              className="p-4 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors text-center"
            >
              <svg className="w-8 h-8 mx-auto text-accent-secondary mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-dark-100 font-medium">View Analysis</p>
              <p className="text-dark-500 text-sm mt-1">Charts and statistics</p>
            </Link>
          </div>

          {/* Collection List */}
          <div className="mt-6">
            <h3 className="text-dark-300 text-sm font-medium mb-3">All Collections</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
              {collections.map(collection => (
                <Link
                  key={collection['Collection ID']}
                  to={`/collections/${collection['Collection ID']}`}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-dark-800 transition-colors"
                >
                  <span className="text-dark-200 text-sm truncate">
                    {collection['Collection or Subsection Name']}
                  </span>
                  <span className="text-dark-500 text-xs">
                    {countTargets(collection)} targets
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
