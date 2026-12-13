import { useEffect, useState, useCallback } from 'react'
import { ordersApi, clientsApi, productsApi, billingApi } from '@/api'
import { Button, Table, Badge, Modal, Input, Select, PageHeader, SearchBar, Pagination, ConfirmDialog } from '@/components/ui'
import { Plus, Printer, Eye, FileDown, FileCode, Receipt, Loader2 } from 'lucide-react'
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

const STATUS_LABELS = {
  pedido_gerado:    'Pedido Gerado',
  em_separacao:     'Em Separação',
  separado:         'Separado',
  pedido_com_falta: 'Com Falta',
  em_rota:          'Em Rota',
  entregue:         'Entregue',
  cancelado:        'Cancelado',
  erro:             'Erro',
}

export default function Orders() {
  const { hasRole } = usePermission()
  const [orders,       setOrders]       = useState([])
  const [meta,         setMeta]         = useState({ page: 1, total_pages: 1 })
  const [filterStatus, setFilterStatus] = useState('')
  const [search,       setSearch]       = useState('')
  const [page,         setPage]         = useState(1)
  const [showCreate,   setShowCreate]   = useState(false)
  const [viewOrder,    setViewOrder]    = useState(null)   // modal de visualização
  const [printOrder,   setPrintOrder]   = useState(null)
  const [loadingView,  setLoadingView]  = useState(false)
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

  // Carrega pedido completo (com itens) e abre o modal de visualização
  const handleView = async (order) => {
    setLoadingView(true)
    try {
      const { data } = await ordersApi.get(order.id)
      const fullOrder = data.data
      // Garante que has_invoice da listagem é preservado caso o detalhe não tenha
      if (!fullOrder.has_invoice && order.has_invoice) {
        fullOrder.has_invoice = true
      }
      setViewOrder(fullOrder)
    } catch {
      toast.error('Erro ao carregar pedido.')
    } finally {
      setLoadingView(false)
    }
  }

  const handlePrint = () => {
    if (viewOrder) setPrintOrder(viewOrder)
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
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button size="sm" variant="ghost" icon={Eye} loading={loadingView}
          onClick={(e) => { e.stopPropagation(); handleView(r) }} />
        {hasRole('vendedor', 'faturamento', 'adm') && !['entregue', 'cancelado'].includes(r.status) && (
          <Button size="sm" variant="ghost"
            onClick={(e) => { e.stopPropagation(); setCancelTarget(r) }}
            className="text-red-500 hover:text-red-700">
            Cancelar
          </Button>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Pedidos"
        subtitle="Gerencie os pedidos de venda e acompanhe o status de cada um."
        actions={hasRole('vendedor', 'adm') && (
          <Button icon={Plus} onClick={() => setShowCreate(true)}>Novo Pedido</Button>
        )}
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

      <Table
        columns={columns}
        data={orders}
        loading={loading}
        onRowClick={handleView}
      />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {showCreate && (
        <CreateOrderModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); fetchOrders() }}
        />
      )}

      {/* Modal de visualização do pedido */}
      {viewOrder && (
        <OrderDetailModal
          order={viewOrder}
          onClose={() => setViewOrder(null)}
          onPrint={handlePrint}
          canCancel={hasRole('vendedor', 'faturamento', 'adm') && !['entregue', 'cancelado'].includes(viewOrder.status)}
          onCancel={() => { setViewOrder(null); setCancelTarget(viewOrder) }}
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

// ── Modal de visualização do pedido ──────────────────────────────────────────
function OrderDetailModal({ order, onClose, onPrint, canCancel, onCancel }) {
  const items    = order?.items ?? []
  const totalQty = items.reduce((s, i) => s + Number(i.quantity ?? 0), 0)

  const [invoice,      setInvoice]      = useState(null)
  const [loadInvoice,  setLoadInvoice]  = useState(false)

  // Busca NF-e sempre que o modal abrir — não depende de has_invoice
  useEffect(() => {
    if (!order?.id) return
    setLoadInvoice(true)
    billingApi.getInvoice(order.id)
      .then(({ data }) => {
        const inv = data?.data ?? data
        if (inv?.id) setInvoice(inv)   // só salva se veio um invoice de verdade
      })
      .catch(() => {})                  // 404 = sem invoice, ignora silenciosamente
      .finally(() => setLoadInvoice(false))
  }, [order?.id])

  const openUrl = (url, label) => {
    if (!url) { toast.error(`${label} não disponível.`); return }
    window.open(url, '_blank')
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Pedido ${order.order_number}`}
      size="xl"
      footer={
        <div className="flex w-full items-center justify-between">
          <div className="flex gap-2">
            <Button variant="ghost" icon={Printer} onClick={onPrint} size="sm">
              Imprimir
            </Button>
            {canCancel && (
              <Button variant="danger" onClick={onCancel} size="sm">
                Cancelar Pedido
              </Button>
            )}
          </div>
          <Button variant="secondary" onClick={onClose}>Fechar</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">

        {/* ── Status em destaque ─────────────────────────────────────────── */}
        <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Status atual</p>
            <Badge value={order.status} className="text-sm px-3 py-1" />
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Nº Pedido</p>
            <p className="text-lg font-bold text-gray-900">{order.order_number}</p>
          </div>
        </div>

        {/* ── Dados gerais ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <InfoField label="Cliente"         value={order.client ?? '—'} />
          <InfoField label="Cidade"          value={order.city ?? '—'} />
          <InfoField label="Vendedor"        value={order.seller ?? '—'} />
          <InfoField label="Data"            value={order.created_at ? new Date(order.created_at).toLocaleDateString('pt-BR') : '—'} />
          <InfoField label="Separador"       value={order.separator ?? '—'} />
          <InfoField label="Total de Caixas" value={order.total_boxes ?? '—'} />
          {order.notes && (
            <div className="col-span-2 sm:col-span-3">
              <InfoField label="Observações" value={order.notes} />
            </div>
          )}
        </div>

        {/* ── Nota Fiscal / Arquivos ─────────────────────────────────────── */}
        {(order.has_invoice || invoice) && (
          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">
              Nota Fiscal
              {invoice?.nfe_number && (
                <span className="ml-2 text-xs font-normal text-gray-500">Nº {invoice.nfe_number}</span>
              )}
            </p>

            {loadInvoice ? (
              <div className="flex items-center gap-2 text-sm text-gray-400 py-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Carregando arquivos...
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {/* DANFE PDF */}
                <button
                  onClick={() => openUrl(invoice?.nfe_pdf_download, 'DANFE')}
                  disabled={!invoice?.nfe_pdf_download}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:border-brand-300 hover:text-brand-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FileDown className="h-4 w-4 text-brand-600" />
                  DANFE (PDF)
                </button>

                {/* XML */}
                <button
                  onClick={() => openUrl(invoice?.nfe_xml_download, 'XML da NF-e')}
                  disabled={!invoice?.nfe_xml_download}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:border-brand-300 hover:text-brand-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FileCode className="h-4 w-4 text-brand-600" />
                  XML da NF-e
                </button>

                {/* Boleto — só se existir */}
                {invoice?.boleto_download && (
                  <button
                    onClick={() => openUrl(invoice.boleto_download, 'Boleto')}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:border-brand-300 hover:text-brand-700"
                  >
                    <Receipt className="h-4 w-4 text-brand-600" />
                    Boleto Bancário
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Itens do pedido ────────────────────────────────────────────── */}
        <div>
          <p className="mb-2 text-sm font-semibold text-gray-700">
            Itens do Pedido <span className="text-gray-400 font-normal">({items.length})</span>
          </p>

          {items.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6 border border-dashed border-gray-200 rounded-lg">
              Nenhum item carregado.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500">#</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500">Código</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500">Produto</th>
                    <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase text-gray-500">Un.</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase text-gray-500">Quantidade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((item, idx) => (
                    <tr key={item.id ?? idx} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 text-gray-400">{idx + 1}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-gray-600">{item.product_code ?? '—'}</td>
                      <td className="px-4 py-2.5 font-medium text-gray-900">{item.product_name ?? '—'}</td>
                      <td className="px-4 py-2.5 text-center text-gray-500">{item.unit ?? '—'}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-gray-900">
                        {Number(item.quantity ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-brand-50 border-t-2 border-brand-200">
                  <tr>
                    <td colSpan={4} className="px-4 py-2.5 text-sm font-semibold text-brand-700 text-right">
                      Total
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-brand-700">
                      {totalQty.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        {/* ── Linha do tempo do status ───────────────────────────────────── */}
        <StatusTimeline status={order.status} />

      </div>
    </Modal>
  )
}

// ── Campo de informação ───────────────────────────────────────────────────────

  return (
    <div>
      <p className="mb-3 text-xs text-gray-500 uppercase tracking-wider font-semibold">Progresso</p>
      <div className="flex items-center gap-0">
        {TIMELINE.map((step, idx) => {
          const done    = idx < currentIdx
          const current = idx === currentIdx
          const pending = idx > currentIdx

          return (
            <div key={step.status} className="flex flex-1 items-center">
              <div className="flex flex-col items-center flex-1">
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                  done    ? 'bg-brand-600 border-brand-600 text-white' :
                  current ? 'bg-white border-brand-600 text-brand-600' :
                            'bg-white border-gray-300 text-gray-400'
                }`}>
                  {done ? '✓' : idx + 1}
                </div>
                <p className={`mt-1 text-xs text-center leading-tight ${
                  current ? 'font-semibold text-brand-600' :
                  done    ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  {step.label}
                </p>
              </div>
              {idx < TIMELINE.length - 1 && (
                <div className={`h-0.5 flex-1 mx-1 mb-4 rounded ${
                  done ? 'bg-brand-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          )
        })}
      </div>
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
