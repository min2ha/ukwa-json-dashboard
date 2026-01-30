export default function StatCard({ title, value, icon: Icon, color = 'primary', subtitle }) {
  const colorClasses = {
    primary: 'text-accent-primary bg-accent-primary/10',
    secondary: 'text-accent-secondary bg-accent-secondary/10',
    success: 'text-accent-success bg-accent-success/10',
    warning: 'text-accent-warning bg-accent-warning/10',
    danger: 'text-accent-danger bg-accent-danger/10',
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-dark-50 mt-2">{value.toLocaleString()}</p>
          {subtitle && <p className="text-dark-500 text-sm mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  )
}
