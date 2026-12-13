import { useEffect, useState, useCallback, useRef } from 'react'
import { ordersApi, clientsApi, productsApi } from '@/api'
import { Button, Table, Badge, Modal, Input, Select, PageHeader, SearchBar, Pagination, ConfirmDialog } from '@/components/ui'
import { Plus, Printer } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'
import { usePermission } from '@/hooks/usePermission'
import OrderPrint from '@/components/print/OrderPrint'

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'pedido_gerado',    label: 'Pedido Gerado' },
  { value: 'em_separacao',     label: 'Em Separação' },
  { value: 'separado',         label: 'Separado' },
  { value: 'pedido_com_falta', label: 'Com Falta' },
  { value: 'em_rota',          label: 'Em Rota' },
  { value: 'entregue',         label: 'Entregue' },
  { value: 'cancelado',        label: 'Cancelado' },
  { value: 'erro',             label: 'Erro' },
]

export default function Orders() {
  const { hasRole } = usePermission()
  const [orders,       setOrders]       = useState([])
  const [meta,         setMeta]         = useState({ page: 1, total_pages: 1 })
  const [filterStatus, setFilterStatus] = useState('')
  const [search,       setSearch]       = useState('')
  const [page,         setPage]         = useState(1)
  const [showCreate,   setShowCreate]   = useState(false)
  const [printOrder,   setPrintOrder]   = useState(null)
  const [loadingPrint, setLoadingPrint] = useState(false)
  const [cancelTarget, setCancelTarget] = useState(null)

  const { run, loading } = useApi()

  const fetchOrders = useCallback(async () => {
    const data = await run(() => ordersApi.list({
      status: filterStatus || undefined,
      company_name: search || undefined,
      page,
    }))
    if (data?.data) { setOrders(data.data.data ?? []); setMeta(data.data) }
  }, [filterStatus, search, page])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const handlePrint = async (order) => {
    setLoadingPrint(true)
    try {
      const { data } = await ordersApi.get(order.id)
      setPrintOrder(data.data)
    } catch {
      toast.error('Erro ao carregar itens do pedido.')
    } finally {
      setLoadingPrint(false)
    }
  }
  const handleCancel = async () => {
    const result = await run(() => ordersApi.cancel(cancelTarget.id))
    if (result !== null) { toast.success('Pedido cancelado.'); setCancelTarget(null); fetchOrders() }
  }

  const columns = [
    { key: 'order_number', label: 'Nº Pedido' },
    { key: 'client',       label: 'Cliente' },
    { key: 'city',         label: 'Cidade' },
    { key: 'seller',       label: 'Vendedor' },
    { key: 'status',       label: 'Status', render: (r) => <Badge value={r.status} /> },
    { key: 'created_at',   label: 'Data', render: (r) => new Date(r.created_at).toLocaleDateString('pt-BR') },
    { key: 'actions',      label: '', render: (r) => (
      <div className="flex gap-1">
        <Button size="sm" variant="ghost" icon={loadingPrint ? undefined : Printer}
            loading={loadingPrint}
            onClick={(e) => { e.stopPropagation(); handlePrint(r) }} />
        {hasRole('vendedor', 'faturamento', 'adm') && !['entregue', 'cancelado'].includes(r.status) && (
          <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setCancelTarget(r) }}
            className="text-red-500 hover:text-red-700">Cancelar</Button>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Pedidos"
        subtitle="Gerencie os pedidos de venda e acompanhe o status de cada um."
        actions={
          hasRole('vendedor', 'adm') && (
            <Button icon={Plus} onClick={() => setShowCreate(true)}>Novo Pedido</Button>
          )
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }}
          placeholder="Buscar por cliente..." className="w-64" />
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1) }}
          className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <Table columns={columns} data={orders} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {showCreate && (
        <CreateOrderModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); fetchOrders() }}
        />
      )}

      {printOrder && (
        <OrderPrint order={printOrder} onClose={() => setPrintOrder(null)} />
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancelar Pedido"
        message={`Deseja cancelar o pedido ${cancelTarget?.order_number}? Esta ação não pode ser desfeita.`}
        confirmLabel="Cancelar Pedido"
      />
    </div>
  )
}

// ── Modal criar pedido ────────────────────────────────────────────────────────
function CreateOrderModal({ onClose, onCreated }) {
  const [clients,  setClients]  = useState([])
  const [products, setProducts] = useState([])
  const [clientId, setClientId] = useState('')
  const [items,    setItems]    = useState([{ product_id: '', quantity: 1 }])
  const [notes,    setNotes]    = useState('')
  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Pedido criado.' })

  useEffect(() => {
    clientsApi.list().then(({ data }) => setClients(data.data?.data ?? []))
    productsApi.list({ active: true, per_page: 100 }).then(({ data }) => setProducts(data.data?.data ?? []))
  }, [])

  const addItem    = () => setItems([...items, { product_id: '', quantity: 1 }])
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i))
  const updateItem = (i, field, val) => {
    const updated = [...items]; updated[i] = { ...updated[i], [field]: val }; setItems(updated)
  }

  const handleSave = async () => {
    if (!clientId) { toast.error('Selecione um cliente.'); return }
    const validItems = items.filter((i) => i.product_id && i.quantity > 0)
    if (!validItems.length) { toast.error('Adicione ao menos um produto.'); return }
    const result = await run(() => ordersApi.create({ client_id: clientId, items: validItems, notes }))
    if (result) onCreated()
  }

  return (
    <Modal open onClose={onClose} title="Novo Pedido" size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} loading={loading}>Salvar Pedido</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Select label="Cliente *" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="">Selecionar cliente...</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.company_name} — {c.cnpj}</option>)}
        </Select>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Produtos *</label>
            <Button size="sm" variant="secondary" icon={Plus} onClick={addItem}>Adicionar</Button>
          </div>
          <div className="flex flex-col gap-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-end">
                <div className="flex-1">
                  <Select value={item.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)}>
                    <option value="">Selecionar produto...</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
                  </Select>
                </div>
                <div className="w-28">
                  <Input type="number" min="0.001" step="0.001" placeholder="Qtd."
                    value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} />
                </div>
                {items.length > 1 && (
                  <Button size="sm" variant="ghost" onClick={() => removeItem(idx)}
                    className="text-red-500 mb-0.5">✕</Button>
                )}
              </div>
            ))}
          </div>
        </div>

        <Input label="Observações" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
    </Modal>
  )
}
