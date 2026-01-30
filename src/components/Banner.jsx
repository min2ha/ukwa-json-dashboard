export default function Banner() {
  return (
    <div className="bg-gradient-to-r from-dark-900 via-dark-800 to-dark-900 border-b border-dark-700">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left: Logo and Title */}
          <div className="flex items-center gap-6">
            <img
              src="/images/ukwa-2018-dark.svg"
              alt="UK Web Archive"
              className="h-14 w-auto"
            />
            <div>
              <h1 className="text-xl font-bold text-dark-50">
                UK Web Archive Collections
              </h1>
              <p className="text-sm text-dark-400 mt-0.5">
                JSON Collection Seed List Dashboard
              </p>
            </div>
          </div>

          {/* Right: Stats Summary */}
          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-dark-500 uppercase tracking-wide">Preserving</p>
              <p className="text-sm font-semibold text-dark-200">UK Web Heritage</p>
            </div>
            <div className="h-8 w-px bg-dark-700" />
            <a
              href="https://www.webarchive.org.uk"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-accent-primary/20 hover:bg-accent-primary/30 text-accent-primary rounded-lg transition-colors text-sm font-medium"
            >
              <span>Visit UKWA</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
