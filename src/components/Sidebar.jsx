import { NavLink } from 'react-router-dom'

const navigation = [
  { name: 'Dashboard', path: '/', icon: DashboardIcon },
  { name: 'Collections', path: '/collections', icon: CollectionIcon },
  { name: 'Analysis', path: '/analysis', icon: AnalysisIcon },
]

function DashboardIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
    </svg>
  )
}

function CollectionIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  )
}

function AnalysisIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

function MenuIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

function ChevronLeftIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  )
}

export default function Sidebar({ isOpen, onToggle }) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-dark-900 border-r border-dark-700 transition-all duration-300 z-50 ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Header with Logo */}
        <div className="flex items-center justify-between h-16 px-3 border-b border-dark-700">
          {isOpen ? (
            <div className="flex items-center flex-1">
              <img
                src="/images/ukwa-2018-dark.svg"
                alt="UK Web Archive"
                className="h-10 w-auto"
              />
            </div>
          ) : (
            <div className="flex items-center justify-center flex-1">
              <img
                src="/images/ukwa-2018-dark.svg"
                alt="UK Web Archive"
                className="h-8 w-auto"
              />
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-dark-800 transition-colors text-dark-400 hover:text-dark-100"
          >
            {isOpen ? <ChevronLeftIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>

        {/* App Title */}
        <div className={`px-4 py-3 border-b border-dark-700 ${isOpen ? '' : 'text-center'}`}>
          {isOpen ? (
            <div>
              <h1 className="text-sm font-semibold text-dark-100">Collections Dashboard</h1>
              <p className="text-xs text-dark-500 mt-0.5">Web Archive Management</p>
            </div>
          ) : (
            <span className="text-xs font-bold text-accent-primary">CRM</span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-accent-primary/20 text-accent-primary'
                    : 'text-dark-300 hover:bg-dark-800 hover:text-dark-100'
                } ${!isOpen ? 'justify-center' : ''}`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span className="font-medium">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-dark-700">
          {isOpen ? (
            <div className="text-xs text-dark-500">
              <p>UK Web Archive</p>
              <p className="mt-1">JSON Collections v1.0.0</p>
            </div>
          ) : (
            <div className="text-center text-xs text-dark-500">v1</div>
          )}
        </div>
      </div>
    </aside>
  )
}
