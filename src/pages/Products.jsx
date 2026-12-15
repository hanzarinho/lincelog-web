import { useEffect, useState, useCallback } from 'react'
import { productsApi } from '@/api'
import { Button, Table, Modal, Input, Select, PageHeader, SearchBar, Pagination, Textarea } from '@/components/ui'
import { Plus, SlidersHorizontal, History } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'
import { usePermission } from '@/hooks/usePermission'

const UNITS = ['UN', 'CX', 'KG', 'LT', 'MT', 'PC', 'PAR', 'RL']

export default function Products() {
  const { hasRole } = usePermission()
  const canWrite    = hasRole('comprador', 'adm')
  const isAdm       = hasRole('adm')

  const [products,     setProducts]     = useState([])
  const [meta,         setMeta]         = useState({ page: 1, total_pages: 1 })
  const [search,       setSearch]       = useState('')
  const [page,         setPage]         = useState(1)
  const [showCreate,   setShowCreate]   = useState(false)
  const [editProduct,  setEditProduct]  = useState(null)
  const [adjustTarget, setAdjustTarget] = useState(null)
  const [historyTarget, setHistoryTarget] = useState(null)

  const { run, loading } = useApi()

  const fetchProducts = useCallback(async () => {
    const data = await run(() => productsApi.list({ search: search || undefined, page }))
    if (data?.data) { setProducts(data.data.data ?? []); setMeta(data.data) }
  }, [search, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const columns = [
    { key: 'code',      label: 'Código' },
    { key: 'name',      label: 'Produto' },
    { key: 'category',  label: 'Categoria', render: (r) => r.category ?? '—' },
    { key: 'unit',      label: 'Un.' },
    { key: 'price',     label: 'Preço', render: (r) => r.price > 0
      ? `R$ ${Number(r.price).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : '—'
    },
    { key: 'stock_qty', label: 'Estoque', render: (r) => (
      <span className={Number(r.stock_qty) <= Number(r.min_stock || 0) && r.min_stock > 0
        ? 'text-red-600 font-semibold'
        : r.stock_qty <= 0 ? 'text-red-600 font-semibold' : 'text-gray-900'
      }>
        {Number(r.stock_qty).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
        {Number(r.min_stock) > 0 && Number(r.stock_qty) <= Number(r.min_stock) && (
          <span className="ml-1 text-xs text-red-500">⚠ mín</span>
        )}
      </span>
    )},
    { key: 'active', label: 'Status', render: (r) => (
      <span className={`text-xs font-medium ${r.active ? 'text-emerald-600' : 'text-red-500'}`}>
        {r.active ? 'Ativo' : 'Inativo'}
      </span>
    )},
    { key: 'actions', label: '', cellClassName: 'text-right', render: (r) => (
      <div className="flex gap-1 justify-end">
        {/* Histórico de movimentações — todos com acesso */}
        <Button size="sm" variant="ghost" icon={History}
          onClick={(e) => { e.stopPropagation(); setHistoryTarget(r) }} />

        {/* Ajuste de estoque — apenas ADM */}
        {isAdm && (
          <Button size="sm" variant="ghost" icon={SlidersHorizontal}
            className="text-brand-600"
            onClick={(e) => { e.stopPropagation(); setAdjustTarget(r) }}>
            Ajustar
          </Button>
        )}

        {canWrite && (
          <Button size="sm" variant="ghost"
            onClick={(e) => { e.stopPropagation(); setEditProduct(r) }}>
            Editar
          </Button>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Produtos e Estoque"
        subtitle="Catálogo de produtos e saldo físico disponível."
        actions={canWrite && <Button icon={Plus} onClick={() => setShowCreate(true)}>Novo Produto</Button>}
      />

      <div className="mb-4">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }}
          placeholder="Buscar por código ou nome..." className="w-72" />
      </div>

      <Table columns={columns} data={products} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {showCreate && (
        <ProductModal
          onClose={() => setShowCreate(false)}
          onSaved={() => { setShowCreate(false); fetchProducts() }}
        />
      )}
      {editProduct && (
        <ProductModal
          product={editProduct}
          onClose={() => setEditProduct(null)}
          onSaved={() => { setEditProduct(null); fetchProducts() }}
        />
      )}
      {adjustTarget && (
        <AdjustStockModal
          product={adjustTarget}
          onClose={() => setAdjustTarget(null)}
          onSaved={() => { setAdjustTarget(null); fetchProducts() }}
        />
      )}
      {historyTarget && (
        <MovementsModal
          product={historyTarget}
          onClose={() => setHistoryTarget(null)}
        />
      )}
    </div>
  )
}

// ── Modal ajuste de estoque ───────────────────────────────────────────────────
function AdjustStockModal({ product, onClose, onSaved }) {
  const [mode,       setMode]       = useState('absolute')  // 'absolute' | 'incremental'
  const [newQty,     setNewQty]     = useState(String(product.stock_qty))
  const [adjustment, setAdjustment] = useState('')
  const [reason,     setReason]     = useState('')

  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Estoque ajustado.' })

  const handleSave = async () => {
    if (!reason.trim()) { toast.error('O motivo é obrigatório.'); return }

    const payload = { reason: reason.trim() }
    if (mode === 'absolute') {
      if (newQty === '') { toast.error('Informe o novo saldo.'); return }
      payload.new_qty = parseFloat(newQty)
    } else {
      if (adjustment === '') { toast.error('Informe o valor de ajuste.'); return }
      payload.adjustment = parseFloat(adjustment)
    }

    const result = await run(() => productsApi.adjustStock(product.id, payload))
    if (result) onSaved()
  }

  const currentQty = Number(product.stock_qty)
  const previewQty = mode === 'absolute'
    ? (newQty !== '' ? parseFloat(newQty) : null)
    : (adjustment !== '' ? currentQty + parseFloat(adjustment) : null)

  return (
    <Modal
      open
      onClose={onClose}
      title={`Ajuste de Estoque — ${product.name}`}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button icon={SlidersHorizontal} onClick={handleSave} loading={loading}>
            Confirmar Ajuste
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Saldo atual */}
        <div className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Saldo Atual</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {currentQty.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
              <span className="text-sm font-normal text-gray-500 ml-1">{product.unit}</span>
            </p>
          </div>
          {previewQty !== null && !isNaN(previewQty) && (
            <div className="text-right">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Novo Saldo</p>
              <p className={`text-2xl font-bold mt-0.5 ${
                previewQty > currentQty ? 'text-emerald-600' :
                previewQty < currentQty ? 'text-red-600' : 'text-gray-900'
              }`}>
                {previewQty.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
                <span className="text-sm font-normal ml-1">{product.unit}</span>
              </p>
              {previewQty !== currentQty && (
                <p className={`text-xs font-medium ${previewQty > currentQty ? 'text-emerald-600' : 'text-red-600'}`}>
                  {previewQty > currentQty ? '+' : ''}{(previewQty - currentQty).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Modo de ajuste */}
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {[
            { value: 'absolute',    label: 'Saldo Absoluto' },
            { value: 'incremental', label: 'Incremental (+/-)' },
          ].map((m) => (
            <button key={m.value} onClick={() => setMode(m.value)}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                mode === m.value ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'absolute' ? (
          <Input
            label="Novo saldo *"
            type="number"
            min="0"
            step="0.001"
            value={newQty}
            onChange={(e) => setNewQty(e.target.value)}
            placeholder={`Ex: ${currentQty}`}
          />
        ) : (
          <Input
            label="Valor de ajuste * (use negativo para diminuir)"
            type="number"
            step="0.001"
            value={adjustment}
            onChange={(e) => setAdjustment(e.target.value)}
            placeholder="Ex: -10 ou +50"
          />
        )}

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Motivo do ajuste * <span className="text-xs text-gray-400">(obrigatório — registrado no log)</span>
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex: Inventário físico realizado em 13/12/2026, correção de divergência..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
          <p className="text-xs text-amber-700">
            ⚠️ Esta operação é registrada no log de auditoria com seu usuário, data/hora e motivo informado.
          </p>
        </div>
      </div>
    </Modal>
  )
}

// ── Modal histórico de movimentações ─────────────────────────────────────────
function MovementsModal({ product, onClose }) {
  const [movements, setMovements] = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    productsApi.movements(product.id, { per_page: 50 })
      .then(({ data }) => setMovements(data.data?.data ?? []))
      .catch(() => toast.error('Erro ao carregar histórico.'))
      .finally(() => setLoading(false))
  }, [product.id])

  const typeLabel = {
    in:                  { label: 'Entrada',       color: 'text-emerald-600', symbol: '+' },
    out:                 { label: 'Saída',          color: 'text-red-600',     symbol: '-' },
    adjustment_in:       { label: 'Ajuste (+)',     color: 'text-blue-600',    symbol: '+' },
    adjustment_out:      { label: 'Ajuste (-)',     color: 'text-orange-600',  symbol: '-' },
  }

  return (
    <Modal open onClose={onClose} title={`Movimentações — ${product.name}`} size="lg">
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        </div>
      ) : movements.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">Nenhuma movimentação registrada.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500">Data</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500">Tipo</th>
                <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase text-gray-500">Quantidade</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500">Referência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movements.map((m) => {
                const t = typeLabel[m.movement_type] ?? { label: m.movement_type, color: 'text-gray-600', symbol: '' }
                return (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 text-gray-500 text-xs">
                      {new Date(m.created_at).toLocaleString('pt-BR')}
                    </td>
                    <td className={`px-4 py-2.5 font-medium ${t.color}`}>{t.label}</td>
                    <td className={`px-4 py-2.5 text-right font-bold ${t.color}`}>
                      {t.symbol}{Number(m.quantity).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
                    </td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">
                      {m.reference_type === 'manual_adjustment' ? 'Ajuste Manual' :
                       m.reference_type === 'purchase_order'    ? 'Recebimento OC' :
                       m.reference_type === 'order'             ? 'Pedido separado' :
                       m.reference_type ?? '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}

// ── Modal criar/editar produto ────────────────────────────────────────────────
function ProductModal({ product, onClose, onSaved }) {
  const isEdit = !!product
  const [form, setForm] = useState({
    code:        product?.code        ?? '',
    name:        product?.name        ?? '',
    description: product?.description ?? '',
    unit:        product?.unit        ?? 'UN',
    stock_qty:   product?.stock_qty   ?? 0,
    min_stock:   product?.min_stock   ?? 0,
    price:       product?.price       ?? 0,
    ipi:         product?.ipi         ?? 0,
    discount:    product?.discount    ?? 0,
    barcode:     product?.barcode     ?? '',
    category:    product?.category    ?? '',
  })
  const { run, loading } = useApi({ showSuccess: true, successMsg: isEdit ? 'Produto atualizado.' : 'Produto criado.' })

  const f = (field) => ({
    value: form[field],
    onChange: (e) => setForm({ ...form, [field]: e.target.value }),
  })

  const handleSave = async () => {
    if (!form.code || !form.name) { toast.error('Código e nome são obrigatórios.'); return }
    const result = isEdit
      ? await run(() => productsApi.update(product.id, form))
      : await run(() => productsApi.create(form))
    if (result) onSaved()
  }

  return (
    <Modal open onClose={onClose} title={isEdit ? 'Editar Produto' : 'Novo Produto'} size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} loading={loading}>Salvar</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">

        {/* Identificação */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Identificação</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Código *" disabled={isEdit} {...f('code')} />
            <Input label="Código de Barras / EAN" {...f('barcode')} placeholder="Ex: 7891234567890" />
            <div className="col-span-2">
              <Input label="Nome *" {...f('name')} />
            </div>
            <Input label="Categoria / Grupo" {...f('category')} placeholder="Ex: Bebidas, Limpeza..." />
            <Select label="Unidade" {...f('unit')}>
              {['UN', 'CX', 'KG', 'LT', 'MT', 'PC', 'PAR', 'RL'].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </Select>
            <div className="col-span-2">
              <Input label="Descrição" {...f('description')} />
            </div>
          </div>
        </div>

        {/* Preços e Impostos */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Preços e Impostos</p>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Preço de Venda (R$)" type="number" min="0" step="0.0001" {...f('price')} placeholder="0,00" />
            <Input label="IPI (%)" type="number" min="0" max="100" step="0.01" {...f('ipi')} placeholder="0,00" />
            <Input label="Desconto (%)" type="number" min="0" max="100" step="0.01" {...f('discount')} placeholder="0,00" />
          </div>
        </div>

        {/* Estoque */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Estoque</p>
          <div className="grid grid-cols-2 gap-3">
            {!isEdit && (
              <Input label="Estoque Inicial" type="number" min="0" step="0.001" {...f('stock_qty')} />
            )}
            <Input label="Estoque Mínimo" type="number" min="0" step="0.001" {...f('min_stock')} placeholder="Alerta abaixo deste valor" />
          </div>
        </div>

      </div>
    </Modal>
  )
}
  )
}
