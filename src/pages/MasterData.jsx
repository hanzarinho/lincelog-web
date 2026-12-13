import { useEffect, useState } from 'react'
import { carriersApi, driversApi, vehiclesApi, separatorsApi, authApi } from '@/api'
import { Button, Table, Modal, Input, Select, PageHeader } from '@/components/ui'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'

const TABS = [
  { key: 'carriers',   label: 'Transportadoras' },
  { key: 'drivers',    label: 'Motoristas' },
  { key: 'vehicles',   label: 'Veículos' },
  { key: 'separators', label: 'Separadores' },
  { key: 'users',      label: 'Usuários' },
]

export default function MasterData() {
  const [tab, setTab] = useState('carriers')

  return (
    <div>
      <PageHeader title="Cadastros" subtitle="Gerencie os dados auxiliares do sistema." />

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-xl bg-gray-100 p-1">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'carriers'   && <CarriersTab />}
      {tab === 'drivers'    && <DriversTab />}
      {tab === 'vehicles'   && <VehiclesTab />}
      {tab === 'separators' && <SeparatorsTab />}
      {tab === 'users'      && <UsersTab />}
    </div>
  )
}

// ── Transportadoras ───────────────────────────────────────────────────────────
function CarriersTab() {
  const [items, setItems] = useState([])
  const [modal, setModal] = useState(null)
  const { run, loading } = useApi()

  const fetch = () => run(() => carriersApi.list()).then((d) => d && setItems(d.data?.data ?? d.data ?? []))
  useEffect(() => { fetch() }, [])

  const cols = [
    { key: 'name',  label: 'Nome' },
    { key: 'cnpj',  label: 'CNPJ', render: (r) => r.cnpj ?? '—' },
    { key: 'phone', label: 'Telefone', render: (r) => r.phone ?? '—' },
    { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={() => setModal(r)}>Editar</Button>
    )},
  ]

  const save = async (form, id) => {
    const result = id
      ? await run(() => carriersApi.update(id, form))
      : await run(() => carriersApi.create(form))
    if (result) { toast.success(id ? 'Atualizado.' : 'Criado.'); setModal(null); fetch() }
  }

  return (
    <TabShell label="Transportadora" items={items} columns={cols} loading={loading}
      modal={modal} onAdd={() => setModal({})} onClose={() => setModal(null)}
      renderForm={(item, onSave) => <SimpleNameForm item={item} onSave={onSave}
        fields={['name', 'cnpj', 'phone', 'email']} labels={['Nome *', 'CNPJ', 'Telefone', 'E-mail']} />}
      onSave={save}
    />
  )
}

// ── Motoristas ────────────────────────────────────────────────────────────────
function DriversTab() {
  const [items, setItems] = useState([])
  const [modal, setModal] = useState(null)
  const { run, loading } = useApi()

  const fetch = () => run(() => driversApi.list()).then((d) => d && setItems(d.data?.data ?? d.data ?? []))
  useEffect(() => { fetch() }, [])

  const cols = [
    { key: 'name', label: 'Nome' },
    { key: 'cpf',  label: 'CPF', render: (r) => r.cpf ?? '—' },
    { key: 'cnh',  label: 'CNH', render: (r) => r.cnh ?? '—' },
    { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={() => setModal(r)}>Editar</Button>
    )},
  ]

  const save = async (form, id) => {
    const result = id ? await run(() => driversApi.update(id, form)) : await run(() => driversApi.create(form))
    if (result) { toast.success(id ? 'Atualizado.' : 'Criado.'); setModal(null); fetch() }
  }

  return (
    <TabShell label="Motorista" items={items} columns={cols} loading={loading}
      modal={modal} onAdd={() => setModal({})} onClose={() => setModal(null)}
      renderForm={(item, onSave) => <SimpleNameForm item={item} onSave={onSave}
        fields={['name', 'cpf', 'cnh', 'phone']} labels={['Nome *', 'CPF', 'CNH', 'Telefone']} />}
      onSave={save}
    />
  )
}

// ── Veículos ──────────────────────────────────────────────────────────────────
function VehiclesTab() {
  const [items,    setItems]    = useState([])
  const [carriers, setCarriers] = useState([])
  const [modal,    setModal]    = useState(null)
  const { run, loading } = useApi()

  const fetch = () => run(() => vehiclesApi.list()).then((d) => d && setItems(d.data?.data ?? d.data ?? []))
  useEffect(() => {
    fetch()
    carriersApi.list().then(({ data }) => setCarriers(data.data?.data ?? []))
  }, [])

  const cols = [
    { key: 'plate',   label: 'Placa' },
    { key: 'model',   label: 'Modelo', render: (r) => r.model ?? '—' },
    { key: 'carrier', label: 'Transportadora', render: (r) => r.carrier ?? '—' },
    { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={() => setModal(r)}>Editar</Button>
    )},
  ]

  const save = async (form, id) => {
    const result = id ? await run(() => vehiclesApi.update(id, form)) : await run(() => vehiclesApi.create(form))
    if (result) { toast.success(id ? 'Atualizado.' : 'Criado.'); setModal(null); fetch() }
  }

  return (
    <TabShell label="Veículo" items={items} columns={cols} loading={loading}
      modal={modal} onAdd={() => setModal({})} onClose={() => setModal(null)}
      renderForm={(item, onSave) => (
        <VehicleForm item={item} carriers={carriers} onSave={onSave} />
      )}
      onSave={save}
    />
  )
}

// ── Separadores ───────────────────────────────────────────────────────────────
function SeparatorsTab() {
  const [items, setItems] = useState([])
  const [modal, setModal] = useState(null)
  const { run, loading } = useApi()

  const fetch = () => run(() => separatorsApi.list()).then((d) => d && setItems(d.data?.data ?? d.data ?? []))
  useEffect(() => { fetch() }, [])

  const cols = [
    { key: 'name',  label: 'Nome' },
    { key: 'badge', label: 'Crachá', render: (r) => r.badge ?? '—' },
    { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={() => setModal(r)}>Editar</Button>
    )},
  ]

  const save = async (form, id) => {
    const result = id ? await run(() => separatorsApi.update(id, form)) : await run(() => separatorsApi.create(form))
    if (result) { toast.success(id ? 'Atualizado.' : 'Criado.'); setModal(null); fetch() }
  }

  return (
    <TabShell label="Separador" items={items} columns={cols} loading={loading}
      modal={modal} onAdd={() => setModal({})} onClose={() => setModal(null)}
      renderForm={(item, onSave) => <SimpleNameForm item={item} onSave={onSave}
        fields={['name', 'badge']} labels={['Nome *', 'Crachá/Matrícula']} />}
      onSave={save}
    />
  )
}

// ── Usuários ──────────────────────────────────────────────────────────────────
function UsersTab() {
  const [items, setItems] = useState([])
  const [modal, setModal] = useState(null)
  const { run, loading } = useApi()

  const fetch = () => run(() => authApi.listUsers()).then((d) => d && setItems(Array.isArray(d) ? d : (d?.data?.data ?? d?.data ?? [])))
  useEffect(() => { fetch() }, [])

  const cols = [
    { key: 'name',  label: 'Nome' },
    { key: 'email', label: 'E-mail' },
    { key: 'role',  label: 'Perfil', render: (r) => <span className="capitalize">{r.role}</span> },
    { key: 'active', label: 'Status', render: (r) => (
      <span className={`text-xs font-medium ${r.active ? 'text-emerald-600' : 'text-red-500'}`}>
        {r.active ? 'Ativo' : 'Inativo'}
      </span>
    )},
    { key: 'actions', label: '', render: (r) => (
      <Button size="sm" variant="ghost" onClick={() => setModal(r)}>Editar</Button>
    )},
  ]

  const save = async (form, id) => {
    const result = id ? await run(() => authApi.updateUser(id, form)) : await run(() => authApi.createUser(form))
    if (result) { toast.success(id ? 'Atualizado.' : 'Usuário criado.'); setModal(null); fetch() }
  }

  return (
    <TabShell label="Usuário" items={items} columns={cols} loading={loading}
      modal={modal} onAdd={() => setModal({})} onClose={() => setModal(null)}
      renderForm={(item, onSave) => <UserForm item={item} onSave={onSave} />}
      onSave={save}
    />
  )
}

// ── Shell genérico de tab ─────────────────────────────────────────────────────
function TabShell({ label, items, columns, loading, modal, onAdd, onClose, renderForm, onSave }) {
  const isEdit = modal && modal.id
  return (
    <>
      <div className="mb-3 flex justify-end">
        <Button icon={Plus} onClick={onAdd}>Novo(a) {label}</Button>
      </div>
      <Table columns={columns} data={items} loading={loading} emptyMessage={`Nenhum(a) ${label} cadastrado(a).`} />

      {modal !== null && (
        <Modal open onClose={onClose} title={isEdit ? `Editar ${label}` : `Novo(a) ${label}`} size="sm"
          footer={null}>
          {renderForm(modal, (form) => onSave(form, modal.id))}
        </Modal>
      )}
    </>
  )
}

// ── Formulário genérico por campos ────────────────────────────────────────────
function SimpleNameForm({ item, fields, labels, onSave }) {
  const init = {}; fields.forEach((f) => { init[f] = item?.[f] ?? '' })
  const [form, setForm] = useState(init)
  const { run, loading } = useApi()

  const handleSave = () => {
    if (!form[fields[0]]) { toast.error(`${labels[0].replace(' *', '')} é obrigatório.`); return }
    onSave(form)
  }

  return (
    <div className="flex flex-col gap-3">
      {fields.map((f, i) => (
        <Input key={f} label={labels[i]} value={form[f]}
          onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
      ))}
      <div className="flex justify-end gap-2 pt-2">
        <Button onClick={handleSave} loading={loading}>Salvar</Button>
      </div>
    </div>
  )
}

function VehicleForm({ item, carriers, onSave }) {
  const [form, setForm] = useState({ plate: item?.plate ?? '', model: item?.model ?? '', carrier_id: item?.carrier_id ?? '' })
  const { run, loading } = useApi()

  const handleSave = () => {
    if (!form.plate) { toast.error('Placa é obrigatória.'); return }
    onSave(form)
  }

  return (
    <div className="flex flex-col gap-3">
      <Input label="Placa *" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })} />
      <Input label="Modelo" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
      <Select label="Transportadora" value={form.carrier_id} onChange={(e) => setForm({ ...form, carrier_id: e.target.value })}>
        <option value="">Selecionar...</option>
        {carriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
      <div className="flex justify-end gap-2 pt-2">
        <Button onClick={handleSave} loading={loading}>Salvar</Button>
      </div>
    </div>
  )
}

function UserForm({ item, onSave }) {
  const isEdit = !!item?.id
  const [form, setForm] = useState({
    name: item?.name ?? '', email: item?.email ?? '',
    password: '', role: item?.role ?? 'vendedor',
  })
  const { run, loading } = useApi()
  const ROLES = ['comprador', 'vendedor', 'operador', 'faturamento', 'adm']

  const handleSave = () => {
    if (!form.name || !form.email) { toast.error('Nome e e-mail são obrigatórios.'); return }
    if (!isEdit && !form.password) { toast.error('Senha é obrigatória.'); return }
    onSave(form)
  }

  return (
    <div className="flex flex-col gap-3">
      <Input label="Nome *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Input label="E-mail *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Input label={isEdit ? 'Nova Senha (deixe em branco para manter)' : 'Senha *'} type="password"
        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <Select label="Perfil *" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
        {ROLES.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
      </Select>
      <div className="flex justify-end gap-2 pt-2">
        <Button onClick={handleSave} loading={loading}>Salvar</Button>
      </div>
    </div>
  )
}
