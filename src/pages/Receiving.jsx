import { useEffect, useState, useCallback } from 'react'
import { receivingApi } from '@/api'
import { Button, Table, Modal, PageHeader, SearchBar, Pagination } from '@/components/ui'
import { PackageCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'

export default function Receiving() {
  const [orders,  setOrders]  = useState([])
  const [meta,    setMeta]    = useState({ page: 1, total_pages: 1 })
  const [search,  setSearch]  = useState('')
  const [page,    setPage]    = useState(1)
  const [confirm, setConfirm] = useState(null)   // order a confirmar

  const { run, loading } = useApi()

  const fetchOrders = useCallback(async () => {
    const data = await run(() => receivingApi.listPending({ search: search || undefined, page }))
    if (data?.data) { setOrders(data.data.data ?? []); setMeta(data.data) }
  }, [search, page])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const columns = [
    { key: 'order_number',  label: 'Nº Ordem' },
    { key: 'supplier_name', label: 'Fornecedor' },
    { key: 'carrier',       label: 'Transportadora', render: (r) => r.carrier ?? '—' },
    { key: 'created_at',    label: 'Data',
      render: (r) => new Date(r.created_at).toLocaleDateString('pt-BR') },
    { key: 'actions',       label: '', render: (r) => (
      <Button size="sm" icon={PackageCheck} onClick={(e) => { e.stopPropagation(); setConfirm(r) }}>
        Confirmar
      </Button>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Recebimento"
        subtitle="Confira as ordens de compra e aloque os produtos no estoque."
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1) }}
          placeholder="Buscar por nº ou fornecedor..."
          className="w-72"
        />
      </div>

      <Table
        columns={columns}
        data={orders}
        loading={loading}
        emptyMessage="Nenhuma ordem de compra pendente de recebimento."
      />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {confirm && (
        <ConfirmReceivingModal
          order={confirm}
          onClose={() => setConfirm(null)}
          onConfirmed={() => { setConfirm(null); fetchOrders() }}
        />
      )}
    </div>
  )
}

// ── Modal de confirmação de recebimento ───────────────────────────────────────
function ConfirmReceivingModal({ order, onClose, onConfirmed }) {
  const [detail,  setDetail]  = useState(null)
  const [items,   setItems]   = useState([])
  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Recebimento confirmado!' })

  useEffect(() => {
    receivingApi.get(order.id).then(({ data }) => {
      setDetail(data.data)
      setItems((data.data.items ?? []).map((i) => ({ ...i, received_qty: i.quantity })))
    })
  }, [order.id])

  const handleConfirm = async () => {
    const payload = items.map((i) => ({
      purchase_order_item_id: i.id,
      received_qty: parseFloat(i.received_qty) || 0,
    }))
    const result = await run(() => receivingApi.confirm(order.id, payload))
    if (result) onConfirmed()
  }

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`Confirmar Recebimento — OC ${order.order_number}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button icon={PackageCheck} onClick={handleConfirm} loading={loading}>
            Confirmar Entrada
          </Button>
        </>
      }
    >
      {!detail ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600">
            Informe as quantidades recebidas. Os produtos serão alocados no estoque.
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-semibold uppercase text-gray-500">
                <th className="pb-2">Produto</th>
                <th className="pb-2 text-right">Qtd. Pedida</th>
                <th className="pb-2 text-right">Qtd. Recebida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-2">{item.product_name}</td>
                  <td className="py-2 text-right text-gray-500">{item.quantity}</td>
                  <td className="py-2 text-right">
                    <input
                      type="number"
                      min="0"
                      step="0.001"
                      value={item.received_qty}
                      onChange={(e) => {
                        const updated = [...items]
                        updated[idx] = { ...item, received_qty: e.target.value }
                        setItems(updated)
                      }}
                      className="w-24 rounded border border-gray-300 px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}
