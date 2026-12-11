import clsx from 'clsx'

/**
 * Card de indicador numérico para o Dashboard.
 * Props: title, value, icon, color ('blue'|'yellow'|'indigo'|'emerald'|'red'|'purple')
 */
const colors = {
  blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    icon: 'bg-blue-100' },
  yellow:  { bg: 'bg-yellow-50',  text: 'text-yellow-600',  icon: 'bg-yellow-100' },
  indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-600',  icon: 'bg-indigo-100' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'bg-emerald-100' },
  red:     { bg: 'bg-red-50',     text: 'text-red-600',     icon: 'bg-red-100' },
  purple:  { bg: 'bg-purple-50',  text: 'text-purple-600',  icon: 'bg-purple-100' },
  orange:  { bg: 'bg-orange-50',  text: 'text-orange-600',  icon: 'bg-orange-100' },
}

export default function StatCard({ title, value, icon: Icon, color = 'blue', alert = false }) {
  const c = colors[color] ?? colors.blue

  return (
    <div
      className={clsx(
        'rounded-xl border p-5 flex items-center gap-4',
        alert ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
      )}
    >
      <div className={clsx('flex h-11 w-11 items-center justify-center rounded-xl', c.icon)}>
        {Icon && <Icon className={clsx('h-5 w-5', c.text)} />}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className={clsx('text-2xl font-bold', c.text)}>{value ?? '—'}</p>
      </div>
    </div>
  )
}
