import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Banner from './components/Banner'
import Dashboard from './pages/Dashboard'
import Collections from './pages/Collections'
import Analysis from './pages/Analysis'
import CollectionDetail from './pages/CollectionDetail'
import { loadAllCollections } from './utils/dataLoader'

function App() {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await loadAllCollections()
        setCollections(data)
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        <div className="text-center">
          <img
            src="/images/ukwa-2018-dark.svg"
            alt="UK Web Archive"
            className="h-20 w-auto mb-6 mx-auto"
          />
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-primary mx-auto"></div>
          <p className="mt-4 text-dark-300">Loading collections...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        <div className="card text-center max-w-md">
          <div className="text-red-400 text-5xl mb-4">!</div>
          <h2 className="text-xl font-semibold text-dark-100 mb-2">Error Loading Data</h2>
          <p className="text-dark-400">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-dark-950">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Banner */}
        <Banner />

        {/* Main Content */}
        <div className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard collections={collections} />} />
            <Route path="/collections" element={<Collections collections={collections} />} />
            <Route path="/collections/:id" element={<CollectionDetail collections={collections} />} />
            <Route path="/analysis" element={<Analysis collections={collections} />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default App
