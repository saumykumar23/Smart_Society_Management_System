export function GlassCard({ children, className = '', hover = true, glow = false }) {
  return (
    <div
      className={`glass-card ${hover ? 'glass-card-hover' : ''} p-6 ${
        glow ? 'shadow-glow-primary' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export function StatCard({ icon: Icon, label, value, sublabel, trend, trendUp = true, gradient = 'from-primary-500 to-violet-500' }) {
  return (
    <GlassCard className="group">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center
                          shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={20} className="text-white" />
        </div>
        {trend && (
          <span className={`badge ${trendUp ? 'badge-success' : 'badge-danger'}`}>
            {trendUp ? '↗' : '↘'} {trend}
          </span>
        )}
      </div>
      <p className="text-sm text-ink-500 mb-1">{label}</p>
      <p className="text-3xl font-display font-bold text-ink-100 mb-1">{value}</p>
      {sublabel && <p className="text-xs text-ink-700">{sublabel}</p>}
    </GlassCard>
  )
}