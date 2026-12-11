import { useEffect, useState } from 'react'
import { ordersApi } from '@/api'
import { StatCard } from '@/components/ui'
import {
  ClipboardList, Scissors, CheckSquare, Truck,
  PackageCheck, AlertTriangle, XCircle, AlertOctagon,
} from 'lucide-react'

const CARDS = [
  { key: 'pedido_gerado',    label: 'Pedidos Gerados',   icon: ClipboardList, color: 'blue' },
  { key: 'em_separacao',    label: 'Em Separação',       icon: Scissors,      color: 'yellow' },
  { key: 'separado',        label: 'Separados',          icon: CheckSquare,   color: 'indigo' },
  { key: 'em_rota',         label: 'Em Rota',            icon: Truck,         color: 'purple' },
  { key: 'entregue',        label: 'Entregues',          icon: PackageCheck,  color: 'emerald' },
  { key: 'pedido_com_falta',label: 'Com Falta',          icon: AlertTriangle, color: 'orange', alert: true },
  { key: 'cancelado',       label: 'Cancelados',         icon: XCircle,       color: 'red' },
  { key: 'erro',            label: 'Com Erro',           icon: AlertOctagon,  color: 'red', alert: true },
]

export default function Dashboard() {
  const [counts,  setCounts]  = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ordersApi.dashboard()
      .then(({ data }) => setCounts(data.data ?? {}))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const alerts = CARDS.filter((c) => c.alert && counts[c.key] > 0)

  return (
    <div className="flex flex-col gap-6">
      {/* Alerta crítico */}
      {alerts.length > 0 && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-5 py-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertTriangle className="h-4 w-4" />
            Atenção — pedidos requerem ação imediata:
          </p>
          <ul className="mt-1 ml-6 list-disc text-sm text-red-600">
            {alerts.map((c) => (
              <li key={c.key}>
                {counts[c.key]} pedido(s) com status <strong>{c.label}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Grid de indicadores */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Visão geral do turno
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((card) => (
            <StatCard
              key={card.key}
              title={card.label}
              value={loading ? '...' : (counts[card.key] ?? 0)}
              icon={card.icon}
              color={card.color}
              alert={card.alert && counts[card.key] > 0}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
