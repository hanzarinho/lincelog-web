import { useEffect, useState, useCallback } from 'react'
import { clientsApi } from '@/api'
import { Button, Table, Modal, Input, PageHeader, SearchBar, Pagination } from '@/components/ui'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'

export default function Clients() {
  const [clients,    setClients]    = useState([])
  const [meta,       setMeta]       = useState({ page: 1, total_pages: 1 })
  const [search,     setSearch]     = useState('')
  const [page,       setPage]       = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [editClient, setEditClient] = useState(null)

  const { run, loading } = useApi()

  const fetchClients = useCallback(async () => {
    const data = await run(() => clientsApi.list({ search: search || undefined, page }))
    if (data?.data) { setClients(data.data.data ?? []); setMeta(data.data) }
  }, [search, page])

  useEffect(() => { fetchClients() }, [fetchClients])

  const columns = [
    { key: 'company_name', label: 'Razão Social' },
    { key: 'cnpj',         label: 'CNPJ' },
    { key: 'city',         label: 'Cidade' },
    { key: 'state',        label: 'UF' },
    { key: 'phone',        label: 'Telefone', render: (r) => r.phone ?? '—' },
    { key: 'active',       label: 'Status', render: (r) => (
      <span className={`text-xs font-medium ${r.active ? 'text-emerald-600' : 'text-red-500'}`}>
        {r.active ? 'Ativo' : 'Inativo'}
      </span>
    )},
    { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setEditClient(r) }}>
        Editar
      </Button>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle="Base cadastral de compradores para autopreenchimento nos pedidos."
        actions={<Button icon={Plus} onClick={() => setShowCreate(true)}>Novo Cliente</Button>}
      />

      <div className="mb-4">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }}
          placeholder="Buscar por nome, CNPJ ou cidade..." className="w-80" />
      </div>

      <Table columns={columns} data={clients} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {showCreate && (
        <ClientModal onClose={() => setShowCreate(false)}
          onSaved={() => { setShowCreate(false); fetchClients() }} />
      )}
      {editClient && (
        <ClientModal client={editClient} onClose={() => setEditClient(null)}
          onSaved={() => { setEditClient(null); fetchClients() }} />
      )}
    </div>
  )
}

function ClientModal({ client, onClose, onSaved }) {
  const isEdit = !!client
  const [form, setForm] = useState({
    company_name: client?.company_name ?? '',
    trade_name:   client?.trade_name   ?? '',
    cnpj:         client?.cnpj         ?? '',
    ie:           client?.ie           ?? '',
    address:      client?.address      ?? '',
    city:         client?.city         ?? '',
    state:        client?.state        ?? '',
    zip_code:     client?.zip_code     ?? '',
    phone:        client?.phone        ?? '',
    email:        client?.email        ?? '',
  })
  const { run, loading } = useApi({ showSuccess: true, successMsg: isEdit ? 'Cliente atualizado.' : 'Cliente criado.' })

  const f = (field) => ({ value: form[field], onChange: (e) => setForm({ ...form, [field]: e.target.value }) })

  const handleSave = async () => {
    if (!form.company_name || !form.cnpj) { toast.error('Razão social e CNPJ são obrigatórios.'); return }
    const result = isEdit
      ? await run(() => clientsApi.update(client.id, form))
      : await run(() => clientsApi.create(form))
    if (result) onSaved()
  }

  return (
    <Modal open onClose={onClose} title={isEdit ? 'Editar Cliente' : 'Novo Cliente'} size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} loading={loading}>Salvar</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Input label="Razão Social *" {...f('company_name')} /></div>
        <Input label="Nome Fantasia" {...f('trade_name')} />
        <Input label="CNPJ *" {...f('cnpj')} placeholder="00.000.000/0000-00" />
        <Input label="Inscrição Estadual" {...f('ie')} />
        <Input label="CEP" {...f('zip_code')} />
        <div className="col-span-2"><Input label="Endereço" {...f('address')} /></div>
        <Input label="Cidade" {...f('city')} />
        <Input label="UF" {...f('state')} maxLength={2} className="uppercase" />
        <Input label="Telefone" {...f('phone')} />
        <Input label="E-mail" type="email" {...f('email')} />
      </div>
    </Modal>
  )
}
