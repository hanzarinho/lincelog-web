import { useEffect, useState, useCallback } from 'react'
import { purchaseOrdersApi, carriersApi } from '@/api'
import { Button, Table, Badge, Modal, Input, Select, PageHeader, SearchBar, Pagination, FileUpload } from '@/components/ui'
import { Plus, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'

export default function PurchaseOrders() {
  const [orders,   setOrders]   = useState([])
  const [carriers, setCarriers] = useState([])
  const [meta,     setMeta]     = useState({ page: 1, total_pages: 1 })
  const [search,   setSearch]   = useState('')
  const [page,     setPage]     = useState(1)

  const [showCreate, setShowCreate] = useState(false)
  const [showDetail, setShowDetail] = useState(null)   // order object

  const { run, loading } = useApi()

  const fetchOrders = useCallback(async () => {
    const data = await run(() => purchaseOrdersApi.list({ order_number: search || undefined, page }))
    if (data?.data) { setOrders(data.data.data ?? []); setMeta(data.data) }
  }, [search, page])

  useEffect(() => { fetchOrders() }, [fetchOrders])
  useEffect(() => { carriersApi.list().then(({ data }) => setCarriers(data.data?.data ?? [])) }, [])

  const columns = [
    { key: 'order_number',  label: 'Nº Ordem' },
    { key: 'supplier_name', label: 'Fornecedor' },
    { key: 'carrier',       label: 'Transportadora', render: (r) => r.carrier ?? '—' },
    { key: 'received',      label: 'Recebido', render: (r) => (
      <Badge value={r.received ? 'entregue' : 'pedido_gerado'} label={r.received ? 'Sim' : 'Não'} />
    )},
    { key: 'created_at',    label: 'Data', render: (r) => new Date(r.created_at).toLocaleDateString('pt-BR') },
    { key: 'actions',       label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setShowDetail(r) }}>
        Ver
      </Button>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Ordens de Compra"
        subtitle="Registre e acompanhe as ordens emitidas aos fornecedores."
        actions={
          <Button icon={Plus} onClick={() => setShowCreate(true)}>Nova Ordem</Button>
        }
      />

      <div className="mb-4 flex gap-3">
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1) }}
          placeholder="Buscar por nº da ordem..."
          className="w-72"
        />
      </div>

      <Table columns={columns} data={orders} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {/* Modal criar OC */}
      <CreatePOModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        carriers={carriers}
        onCreated={() => { setShowCreate(false); fetchOrders() }}
      />

      {/* Modal detalhe OC */}
      {showDetail && (
        <PODetailModal
          order={showDetail}
          onClose={() => setShowDetail(null)}
        />
      )}
    </div>
  )
}

// ── Modal criar OC ────────────────────────────────────────────────────────────
function CreatePOModal({ open, onClose, carriers, onCreated }) {
  const [form,    setForm]    = useState({ order_number: '', supplier_name: '', carrier_id: '', notes: '' })
  const [fileKey, setFileKey] = useState(null)
  const [tab,     setTab]     = useState('manual')   // 'manual' | 'upload'
  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Ordem de compra criada.' })

  const handleSave = async () => {
    if (!form.order_number || !form.supplier_name) {
      toast.error('Preencha nº da ordem e fornecedor.')
      return
    }
    const data = await run(() => purchaseOrdersApi.create({ ...form, file_url: fileKey }))
    if (data) onCreated()
  }

  return (
    <Modal open={open} onClose={onClose} title="Nova Ordem de Compra" size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} loading={loading}>Salvar</Button>
        </>
      }
    >
      {/* Tabs */}
      <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1">
        {['manual', 'upload'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${tab === t ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'manual' ? 'Registro Manual' : 'Anexar PDF'}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <Input label="Nº da Ordem de Compra *" value={form.order_number}
          onChange={(e) => setForm({ ...form, order_number: e.target.value })} />
        <Input label="Fornecedor *" value={form.supplier_name}
          onChange={(e) => setForm({ ...form, supplier_name: e.target.value })} />
        <Select label="Transportadora" value={form.carrier_id}
          onChange={(e) => setForm({ ...form, carrier_id: e.target.value })}>
          <option value="">Selecionar...</option>
          {carriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Input label="Observações" value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })} />

        {tab === 'upload' && (
          <FileUpload
            label="Ordem de Compra (PDF)"
            accept=".pdf"
            onPresign={(name, type) =>
              purchaseOrdersApi.presign(name, type).then((r) => r.data.data)
            }
            onComplete={(key) => setFileKey(key)}
          />
        )}
      </div>
    </Modal>
  )
}

// ── Modal detalhe OC ──────────────────────────────────────────────────────────
function PODetailModal({ order, onClose }) {
  return (
    <Modal open={!!order} onClose={onClose} title={`OC ${order?.order_number}`} size="md">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div><dt className="text-gray-500">Fornecedor</dt><dd className="font-medium">{order?.supplier_name}</dd></div>
        <div><dt className="text-gray-500">Transportadora</dt><dd className="font-medium">{order?.carrier ?? '—'}</dd></div>
        <div><dt className="text-gray-500">Recebido</dt><dd><Badge value={order?.received ? 'entregue' : 'pedido_gerado'} label={order?.received ? 'Sim' : 'Não'} /></dd></div>
        <div><dt className="text-gray-500">Data</dt><dd>{order?.created_at ? new Date(order.created_at).toLocaleDateString('pt-BR') : '—'}</dd></div>
        {order?.notes && <div className="col-span-2"><dt className="text-gray-500">Observações</dt><dd>{order.notes}</dd></div>}
        {order?.file_url && (
          <div className="col-span-2">
            <dt className="text-gray-500">PDF</dt>
            <dd><a href="#" className="text-brand-600 underline text-sm">Ver arquivo</a></dd>
          </div>
        )}
      </dl>
    </Modal>
  )
}
