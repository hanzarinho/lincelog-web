import { useEffect, useState, useCallback } from 'react'
import { expeditionApi, ordersApi, carriersApi, driversApi, vehiclesApi } from '@/api'
import { Button, Table, Badge, Modal, Select, PageHeader, Pagination, ConfirmDialog } from '@/components/ui'
import { Plus, Printer, Download, XCircle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'
import RomaneioPrint from '@/components/print/RomaneioPrint'

export default function Expedition() {
  const [routes,     setRoutes]     = useState([])
  const [meta,       setMeta]       = useState({ page: 1, total_pages: 1 })
  const [page,       setPage]       = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [printRoute, setPrintRoute] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)

  const { run, loading } = useApi()

  const fetchRoutes = useCallback(async () => {
    const data = await run(() => expeditionApi.list({ page }))
    if (data?.data) { setRoutes(data.data.data ?? []); setMeta(data.data) }
  }, [page])

  useEffect(() => { fetchRoutes() }, [fetchRoutes])

  const handleCancel = async () => {
    const result = await run(() => expeditionApi.cancel(cancelTarget.id))
    if (result !== null) { toast.success('Roteiro cancelado.'); setCancelTarget(null); fetchRoutes() }
  }

  const handleExport = async (route) => {
    const data = await run(() => expeditionApi.export(route.id))
    if (data) {
      const exportData = data.data ?? data
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url; a.download = `roteiro-${route.route_number}.json`; a.click()
      URL.revokeObjectURL(url)
    }
  }

  const handlePrint = async (route) => {
    const data = await run(() => expeditionApi.manifest(route.id))
    if (data) setPrintRoute(data.data ?? data)
  }

  const columns = [
    { key: 'route_number', label: 'Nº Roteiro' },
    { key: 'carrier',      label: 'Transportadora' },
    { key: 'driver',       label: 'Motorista' },
    { key: 'plate',        label: 'Placa' },
    { key: 'total_orders', label: 'Pedidos', render: (r) => r.total_orders },
    { key: 'status',       label: 'Status', render: (r) => (
      <Badge value={r.status === 'ativo' ? 'em_rota' : 'cancelado'} label={r.status === 'ativo' ? 'Ativo' : 'Cancelado'} />
    )},
    { key: 'created_at', label: 'Data', render: (r) => new Date(r.created_at).toLocaleDateString('pt-BR') },
    { key: 'actions',    label: '', render: (r) => (
      <div className="flex gap-1">
        <Button size="sm" variant="ghost" icon={Printer} onClick={(e) => { e.stopPropagation(); handlePrint(r) }} />
        <Button size="sm" variant="ghost" icon={Download} onClick={(e) => { e.stopPropagation(); handleExport(r) }} />
        {r.status === 'ativo' && (
          <Button size="sm" variant="ghost" icon={XCircle} onClick={(e) => { e.stopPropagation(); setCancelTarget(r) }}
            className="text-red-500" />
        )}
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Expedição"
        subtitle="Crie roteiros de entrega agrupando as notas fiscais emitidas."
        actions={<Button icon={Plus} onClick={() => setShowCreate(true)}>Novo Roteiro</Button>}
      />

      <Table columns={columns} data={routes} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {showCreate && (
        <CreateRouteModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); fetchRoutes() }}
        />
      )}

      {printRoute && (
        <RomaneioPrint manifest={printRoute} onClose={() => setPrintRoute(null)} />
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancelar Roteiro"
        message={`Deseja cancelar o roteiro ${cancelTarget?.route_number}? Os pedidos voltarão para 'Separado'.`}
        confirmLabel="Cancelar Roteiro"
      />
    </div>
  )
}

// ── Modal criar roteiro ───────────────────────────────────────────────────────
function CreateRouteModal({ onClose, onCreated }) {
  const [carriers,  setCarriers]  = useState([])
  const [drivers,   setDrivers]   = useState([])
  const [vehicles,  setVehicles]  = useState([])
  const [available, setAvailable] = useState([])  // pedidos separados c/ NF
  const [selected,  setSelected]  = useState([])
  const [form,      setForm]      = useState({ carrier_id: '', driver_id: '', vehicle_id: '' })

  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Roteiro criado.' })

  useEffect(() => {
    carriersApi.list().then(({ data }) => setCarriers(data.data?.data ?? []))
    driversApi.list().then(({ data }) => setDrivers(data.data?.data ?? []))
    vehiclesApi.list().then(({ data }) => setVehicles(data.data?.data ?? []))
    ordersApi.list({ status: 'separado', per_page: 100 }).then(({ data }) => setAvailable(data.data?.data ?? []))
  }, [])

  const toggleOrder = (id) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])

  const handleSave = async () => {
    if (!form.carrier_id || !form.driver_id || !form.vehicle_id) {
      toast.error('Preencha transportadora, motorista e veículo.'); return
    }
    if (!selected.length) { toast.error('Selecione ao menos um pedido.'); return }
    const result = await run(() => expeditionApi.create({ ...form, order_ids: selected }))
    if (result) onCreated()
  }

  return (
    <Modal open onClose={onClose} title="Novo Roteiro de Entrega" size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} loading={loading}>Criar Roteiro</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          <Select label="Transportadora *" value={form.carrier_id}
            onChange={(e) => setForm({ ...form, carrier_id: e.target.value })}>
            <option value="">Selecionar...</option>
            {carriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select label="Motorista *" value={form.driver_id}
            onChange={(e) => setForm({ ...form, driver_id: e.target.value })}>
            <option value="">Selecionar...</option>
            {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select label="Veículo *" value={form.vehicle_id}
            onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}>
            <option value="">Selecionar...</option>
            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} — {v.model}</option>)}
          </Select>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Pedidos Disponíveis (separados com NF-e)</p>
          {available.length === 0 ? (
            <p className="text-sm text-gray-400">Nenhum pedido disponível para roteirização.</p>
          ) : (
            <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-200 divide-y divide-gray-100">
              {available.map((order) => (
                <label key={order.id} className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-gray-50">
                  <input type="checkbox" checked={selected.includes(order.id)}
                    onChange={() => toggleOrder(order.id)} className="rounded border-gray-300 text-brand-600" />
                  <div className="flex-1 text-sm">
                    <span className="font-medium">{order.order_number}</span>
                    <span className="ml-2 text-gray-500">{order.client} — {order.city}</span>
                  </div>
                  <span className="text-xs text-gray-400">{order.total_boxes} cx</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
