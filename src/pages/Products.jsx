import { useEffect, useState, useCallback } from 'react'
import { productsApi } from '@/api'
import { Button, Table, Modal, Input, Select, PageHeader, SearchBar, Pagination } from '@/components/ui'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'
import { usePermission } from '@/hooks/usePermission'

const UNITS = ['UN', 'CX', 'KG', 'LT', 'MT', 'PC', 'PAR', 'RL']

export default function Products() {
  const { hasRole } = usePermission()
  const canWrite    = hasRole('comprador', 'adm')

  const [products,    setProducts]    = useState([])
  const [meta,        setMeta]        = useState({ page: 1, total_pages: 1 })
  const [search,      setSearch]      = useState('')
  const [page,        setPage]        = useState(1)
  const [showCreate,  setShowCreate]  = useState(false)
  const [editProduct, setEditProduct] = useState(null)

  const { run, loading } = useApi()

  const fetchProducts = useCallback(async () => {
    const data = await run(() => productsApi.list({ search: search || undefined, page }))
    if (data?.data) { setProducts(data.data.data ?? []); setMeta(data.data) }
  }, [search, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const columns = [
    { key: 'code',      label: 'Código' },
    { key: 'name',      label: 'Produto' },
    { key: 'unit',      label: 'Un.' },
    { key: 'stock_qty', label: 'Estoque', render: (r) => (
      <span className={r.stock_qty <= 0 ? 'text-red-600 font-medium' : 'text-gray-900'}>
        {Number(r.stock_qty).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
      </span>
    )},
    { key: 'active', label: 'Status', render: (r) => (
      <span className={`text-xs font-medium ${r.active ? 'text-emerald-600' : 'text-red-500'}`}>
        {r.active ? 'Ativo' : 'Inativo'}
      </span>
    )},
    canWrite && { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setEditProduct(r) }}>
        Editar
      </Button>
    )},
  ].filter(Boolean)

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
    </div>
  )
}

function ProductModal({ product, onClose, onSaved }) {
  const isEdit = !!product
  const [form, setForm] = useState({
    code: product?.code ?? '',
    name: product?.name ?? '',
    description: product?.description ?? '',
    unit: product?.unit ?? 'UN',
    stock_qty: product?.stock_qty ?? 0,
  })
  const { run, loading } = useApi({ showSuccess: true, successMsg: isEdit ? 'Produto atualizado.' : 'Produto criado.' })

  const handleSave = async () => {
    if (!form.code || !form.name) { toast.error('Código e nome são obrigatórios.'); return }
    const result = isEdit
      ? await run(() => productsApi.update(product.id, form))
      : await run(() => productsApi.create(form))
    if (result) onSaved()
  }

  return (
    <Modal open onClose={onClose} title={isEdit ? 'Editar Produto' : 'Novo Produto'} size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} loading={loading}>Salvar</Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Input label="Código *" value={form.code} disabled={isEdit}
          onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <Input label="Nome *" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Descrição" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <Select label="Unidade" value={form.unit}
          onChange={(e) => setForm({ ...form, unit: e.target.value })}>
          {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
        </Select>
        {!isEdit && (
          <Input label="Estoque inicial" type="number" min="0" step="0.001" value={form.stock_qty}
            onChange={(e) => setForm({ ...form, stock_qty: e.target.value })} />
        )}
      </div>
    </Modal>
  )
}
