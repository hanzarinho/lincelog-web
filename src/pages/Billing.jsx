import { useEffect, useState, useCallback } from 'react'
import { billingApi, separatorsApi } from '@/api'
import { Button, Table, Badge, Modal, Input, Select, PageHeader, Pagination, FileUpload } from '@/components/ui'
import { Play, CheckCircle, AlertTriangle, FileText, FileDown, FileCode, Receipt } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApi } from '@/hooks/useApi'

// ── Helper: busca presigned URL de download e abre numa nova aba ──────────────
async function downloadFile(fileKey, label) {
  if (!fileKey) { toast.error(`${label} não disponível.`); return }
  try {
    const { data } = await billingApi.getInvoice._download
      ? billingApi.getInvoice._download(fileKey)
      : await import('@/api').then(({ storageApi }) => storageApi.download(fileKey))
    window.open(data.data?.download_url || data.download_url, '_blank')
  } catch {
    toast.error(`Erro ao baixar ${label}.`)
  }
}

export default function Billing() {
  const [orders,       setOrders]     = useState([])
  const [meta,         setMeta]       = useState({ page: 1, total_pages: 1 })
  const [filterStatus, setFilter]     = useState('')
  const [page,         setPage]       = useState(1)
  const [modal,        setModal]      = useState(null)
  const [invoiceModal, setInvoiceModal] = useState(null)  // order para ver NF-e

  const { run, loading } = useApi()

  const fetchOrders = useCallback(async () => {
    const data = await run(() => billingApi.list({ status: filterStatus || undefined, page }))
    if (data?.data) { setOrders(data.data.data ?? []); setMeta(data.data) }
  }, [filterStatus, page])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const handleStartSep = async (order) => {
    const result = await run(() => billingApi.startSeparation(order.id))
    if (result !== null) { toast.success('Pedido liberado para separação.'); fetchOrders() }
  }

  const columns = [
    { key: 'order_number', label: 'Nº Pedido' },
    { key: 'client',       label: 'Cliente' },
    { key: 'city',         label: 'Cidade' },
    { key: 'status',       label: 'Status', render: (r) => <Badge value={r.status} /> },
    { key: 'total_boxes',  label: 'Caixas', render: (r) => r.total_boxes ?? '—' },
    { key: 'has_invoice',  label: 'NF-e', render: (r) => r.has_invoice
      ? <Badge value="entregue" label="Sim" />
      : <Badge value="pedido_gerado" label="Não" /> },
    { key: 'actions', label: '', cellClassName: 'text-right', render: (r) => (
      <div className="flex gap-1 justify-end flex-wrap">
        {/* Botões de download — só aparecem quando há NF-e */}
        {r.has_invoice && (
          <Button size="sm" variant="secondary" icon={FileDown}
            onClick={(e) => { e.stopPropagation(); setInvoiceModal(r) }}>
            Arquivos
          </Button>
        )}

        {r.status === 'pedido_gerado' && (
          <Button size="sm" icon={Play}
            onClick={(e) => { e.stopPropagation(); handleStartSep(r) }}>
            Separar
          </Button>
        )}
        {(r.status === 'em_separacao' || r.status === 'pedido_com_falta') && (
          <>
            <Button size="sm" variant="success" icon={CheckCircle}
              onClick={(e) => { e.stopPropagation(); setModal({ type: 'complete', order: r }) }}>
              Concluir
            </Button>
            <Button size="sm" variant="secondary" icon={AlertTriangle}
              onClick={(e) => { e.stopPropagation(); setModal({ type: 'shortage', order: r }) }}>
              Falta
            </Button>
          </>
        )}
        {r.status === 'separado' && (
          <Button size="sm" variant="secondary" icon={FileText}
            onClick={(e) => { e.stopPropagation(); setModal({ type: 'invoice', order: r }) }}>
            Emitir NF-e
          </Button>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader title="Faturamento" subtitle="Gerencie separação e emissão de notas fiscais." />

      <div className="mb-4">
        <select
          value={filterStatus}
          onChange={(e) => { setFilter(e.target.value); setPage(1) }}
          className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">Todos</option>
          <option value="pedido_gerado">Pedido Gerado</option>
          <option value="em_separacao">Em Separação</option>
          <option value="separado">Separado</option>
        </select>
      </div>

      <Table columns={columns} data={orders} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.total_pages} onPageChange={setPage} />

      {modal?.type === 'complete' && (
        <CompleteSepModal order={modal.order} onClose={() => setModal(null)}
          onDone={() => { setModal(null); fetchOrders() }} />
      )}
      {modal?.type === 'shortage' && (
        <ShortageModal order={modal.order} onClose={() => setModal(null)}
          onDone={() => { setModal(null); fetchOrders() }} />
      )}
      {modal?.type === 'invoice' && (
        <InvoiceModal order={modal.order} onClose={() => setModal(null)}
          onDone={() => { setModal(null); fetchOrders() }} />
      )}
      {invoiceModal && (
        <InvoiceFilesModal order={invoiceModal} onClose={() => setInvoiceModal(null)} />
      )}
    </div>
  )
}

// ── Modal arquivos da NF-e (download) ─────────────────────────────────────────
function InvoiceFilesModal({ order, onClose }) {
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    billingApi.getInvoice(order.id)
      .then(({ data }) => setInvoice(data.data))
      .catch(() => toast.error('Erro ao carregar arquivos da NF-e.'))
      .finally(() => setLoading(false))
  }, [order.id])

  const openUrl = (url, label) => {
    if (!url) { toast.error(`${label} não disponível.`); return }
    window.open(url, '_blank')
  }

  return (
    <Modal open onClose={onClose} title={`Arquivos — ${order.order_number}`} size="sm">
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        </div>
      ) : !invoice ? (
        <p className="text-sm text-gray-500">Nenhum arquivo encontrado.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {invoice.nfe_number && (
            <div className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-3">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Nº Nota Fiscal</p>
              <p className="font-semibold text-gray-900 mt-0.5">{invoice.nfe_number}</p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-700">Downloads</p>

            <button
              onClick={() => openUrl(invoice.nfe_pdf_download, 'DANFE')}
              disabled={!invoice.nfe_pdf_download}
              className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 text-left hover:bg-brand-50 hover:border-brand-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FileDown className="h-5 w-5 text-brand-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900">DANFE (PDF)</p>
                <p className="text-xs text-gray-500">Documento Auxiliar da Nota Fiscal</p>
              </div>
            </button>

            <button
              onClick={() => openUrl(invoice.nfe_xml_download, 'XML da NF-e')}
              disabled={!invoice.nfe_xml_download}
              className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 text-left hover:bg-brand-50 hover:border-brand-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FileCode className="h-5 w-5 text-brand-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900">XML da NF-e</p>
                <p className="text-xs text-gray-500">Arquivo estruturado para sistemas</p>
              </div>
            </button>

            {invoice.boleto_download && (
              <button
                onClick={() => openUrl(invoice.boleto_download, 'Boleto')}
                className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 text-left hover:bg-brand-50 hover:border-brand-300 transition-colors"
              >
                <Receipt className="h-5 w-5 text-brand-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Boleto Bancário</p>
                  <p className="text-xs text-gray-500">PDF do boleto para pagamento</p>
                </div>
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

// ── Modal completar separação ─────────────────────────────────────────────────
function CompleteSepModal({ order, onClose, onDone }) {
  const [separators, setSeparators] = useState([])
  const [separatorId, setSeparatorId] = useState('')
  const [totalBoxes, setTotalBoxes] = useState('')
  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Separação concluída.' })

  useEffect(() => {
    separatorsApi.list().then(({ data }) => setSeparators(data.data?.data ?? []))
  }, [])

  const handleSave = async () => {
    if (!separatorId || !totalBoxes) { toast.error('Preencha separador e nº de caixas.'); return }
    const result = await run(() => billingApi.completeSeparation(order.id, {
      separator_id: separatorId, total_boxes: parseInt(totalBoxes),
    }))
    if (result) onDone()
  }

  return (
    <Modal open onClose={onClose} title={`Concluir Separação — ${order.order_number}`} size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button icon={CheckCircle} onClick={handleSave} loading={loading}>Confirmar</Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Select label="Separador *" value={separatorId} onChange={(e) => setSeparatorId(e.target.value)}>
          <option value="">Selecionar separador...</option>
          {separators.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Input label="Total de Caixas *" type="number" min="1" value={totalBoxes}
          onChange={(e) => setTotalBoxes(e.target.value)} placeholder="Ex: 12" />
      </div>
    </Modal>
  )
}

// ── Modal sinalizar falta ─────────────────────────────────────────────────────
function ShortageModal({ order, onClose, onDone }) {
  const [notes, setNotes] = useState('')
  const { run, loading } = useApi({ showSuccess: true, successMsg: 'Falta sinalizada.' })

  const handleSave = async () => {
    const result = await run(() => billingApi.flagShortage(order.id, notes))
    if (result) onDone()
  }

  return (
    <Modal open onClose={onClose} title={`Sinalizar Falta — ${order.order_number}`} size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="danger" icon={AlertTriangle} onClick={handleSave} loading={loading}>Confirmar Falta</Button>
        </>
      }
    >
      <Input label="Observações (opcional)" value={notes}
        onChange={(e) => setNotes(e.target.value)} placeholder="Descreva o produto em falta..." />
    </Modal>
  )
}

// ── Modal emitir NF-e ─────────────────────────────────────────────────────────
function InvoiceModal({ order, onClose, onDone }) {
  const [nfeNumber, setNfeNumber] = useState('')
  const [nfePdfKey, setNfePdfKey] = useState('')
  const [nfeXmlKey, setNfeXmlKey] = useState('')
  const [boletoKey, setBoletoKey] = useState('')
  const { run, loading } = useApi({ showSuccess: true, successMsg: 'NF-e vinculada ao pedido.' })

  const handleSave = async () => {
    if (!nfePdfKey || !nfeXmlKey) { toast.error('Anexe o PDF e o XML da NF-e.'); return }
    const result = await run(() => billingApi.attachInvoice(order.id, {
      nfe_number: nfeNumber, nfe_pdf_key: nfePdfKey, nfe_xml_key: nfeXmlKey, boleto_key: boletoKey,
    }))
    if (result) onDone()
  }

  const getPresign = (type) => async (name) => {
    const { data } = await billingApi.presign(type, name)
    return data.data
  }

  return (
    <Modal open onClose={onClose} title={`Emitir NF-e — ${order.order_number}`} size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button icon={FileText} onClick={handleSave} loading={loading}>Vincular NF-e</Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Input label="Nº da Nota Fiscal" value={nfeNumber}
          onChange={(e) => setNfeNumber(e.target.value)} placeholder="Ex: 000012345" />
        <FileUpload label="DANFE (PDF) *" accept=".pdf"
          onPresign={getPresign('nfe_pdf')} onComplete={setNfePdfKey} />
        <FileUpload label="XML da NF-e *" accept=".xml"
          onPresign={getPresign('nfe_xml')} onComplete={setNfeXmlKey} />
        <FileUpload label="Boleto (PDF — opcional)" accept=".pdf"
          onPresign={getPresign('boleto')} onComplete={setBoletoKey} />
      </div>
    </Modal>
  )
}
