import { useEffect } from 'react'

/**
 * Layout de impressão do Pedido de Separação.
 * Busca o pedido completo com itens antes de renderizar.
 */
export default function OrderPrint({ order, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
      const afterPrint = () => { onClose(); window.removeEventListener('afterprint', afterPrint) }
      window.addEventListener('afterprint', afterPrint)
    }, 400)
    return () => clearTimeout(timer)
  }, [onClose])

  const items = order?.items ?? []
  const date  = order?.created_at
    ? new Date(order.created_at).toLocaleDateString('pt-BR')
    : '—'

  return (
    <div className="print-content">
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm 15mm; }
        }
      `}</style>

      {/* ── Cabeçalho ──────────────────────────────────────────────────────── */}
      <div style={styles.header}>
        <div>
          <div style={styles.logo}>L</div>
          <div>
            <div style={styles.logoName}>LinceLog</div>
            <div style={styles.logoSub}>Sistema de Gestão Logística</div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={styles.docLabel}>PEDIDO DE SEPARAÇÃO</div>
          <div style={styles.docNumber}>{order?.order_number ?? '—'}</div>
        </div>
      </div>

      {/* ── Dados do pedido ─────────────────────────────────────────────────── */}
      <div style={styles.infoGrid}>
        <InfoField label="Cliente" value={order?.client ?? '—'} />
        <InfoField label="Cidade" value={order?.city ?? '—'} />
        <InfoField label="Vendedor" value={order?.seller ?? '—'} />
        <InfoField label="Data" value={date} />
        <InfoField label="Status" value={order?.status?.replace(/_/g, ' ') ?? '—'} />
        <InfoField label="Nº Pedido" value={order?.order_number ?? '—'} />
        {order?.notes && (
          <div style={{ gridColumn: '1 / -1' }}>
            <InfoField label="Observações" value={order.notes} />
          </div>
        )}
      </div>

      {/* ── Tabela de itens ─────────────────────────────────────────────────── */}
      <div style={styles.sectionTitle}>ITENS DO PEDIDO</div>

      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={{ ...styles.th, width: '8%' }}>#</th>
            <th style={{ ...styles.th, width: '15%' }}>Código</th>
            <th style={{ ...styles.th, width: '45%' }}>Produto / Descrição</th>
            <th style={{ ...styles.th, width: '8%', textAlign: 'center' }}>Un.</th>
            <th style={{ ...styles.th, width: '12%', textAlign: 'right' }}>Qtd. Pedida</th>
            <th style={{ ...styles.th, width: '12%', textAlign: 'right' }}>Qtd. Separada</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ ...styles.td, textAlign: 'center', color: '#9ca3af', padding: '16px' }}>
                Nenhum item no pedido.
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={item.id ?? idx} style={{ background: idx % 2 === 0 ? '#f9fafb' : '#fff' }}>
                <td style={{ ...styles.td, color: '#6b7280' }}>{idx + 1}</td>
                <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: 10 }}>
                  {item.product_code ?? '—'}
                </td>
                <td style={{ ...styles.td, fontWeight: 500 }}>
                  {item.product_name ?? '—'}
                </td>
                <td style={{ ...styles.td, textAlign: 'center' }}>
                  {item.unit ?? '—'}
                </td>
                <td style={{ ...styles.td, textAlign: 'right', fontWeight: 700 }}>
                  {Number(item.quantity ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
                </td>
                <td style={{ ...styles.td, textAlign: 'right', borderBottom: '1px solid #374151' }}>
                  {/* Espaço para o separador preencher à mão */}
                  &nbsp;
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr style={{ background: '#be123c', color: '#fff' }}>
            <td colSpan={4} style={{ ...styles.td, fontWeight: 700, textAlign: 'right', color: '#fff' }}>
              TOTAL DE ITENS
            </td>
            <td style={{ ...styles.td, textAlign: 'right', fontWeight: 800, color: '#fff' }}>
              {items.reduce((sum, i) => sum + Number(i.quantity ?? 0), 0)
                .toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
            </td>
            <td style={styles.td} />
          </tr>
        </tfoot>
      </table>

      {/* ── Resumo ──────────────────────────────────────────────────────────── */}
      <div style={styles.summaryRow}>
        <div style={styles.summaryBox}>
          <div style={styles.summaryLabel}>Total de Produtos</div>
          <div style={styles.summaryValue}>{items.length}</div>
        </div>
        <div style={styles.summaryBox}>
          <div style={styles.summaryLabel}>Total de Unidades</div>
          <div style={styles.summaryValue}>
            {items.reduce((s, i) => s + Number(i.quantity ?? 0), 0)
              .toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
          </div>
        </div>
        <div style={{ ...styles.summaryBox, borderColor: '#be123c', background: '#fff1f2' }}>
          <div style={{ ...styles.summaryLabel, color: '#be123c' }}>Total de Caixas</div>
          <div style={{ ...styles.summaryValue, color: '#be123c', fontSize: 24 }}>______</div>
        </div>
      </div>

      {/* ── Assinaturas ─────────────────────────────────────────────────────── */}
      <div style={styles.sigRow}>
        <SignatureBox label="Separador" />
        <SignatureBox label="Conferência de Volumes" />
        <SignatureBox label="Faturamento / Liberação" />
      </div>

      {/* ── Rodapé ──────────────────────────────────────────────────────────── */}
      <div style={styles.footer}>
        <span>LinceLog — Documento gerado em {new Date().toLocaleString('pt-BR')}</span>
        <span>Pedido: {order?.order_number ?? '—'}</span>
      </div>
    </div>
  )
}

function InfoField({ label, value }) {
  return (
    <div style={{ marginBottom: 2 }}>
      <span style={{ fontSize: 9, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}:{' '}
      </span>
      <span style={{ fontSize: 11, fontWeight: 600, color: '#111827' }}>{value}</span>
    </div>
  )
}

function SignatureBox({ label }) {
  return (
    <div style={{ textAlign: 'center', flex: 1 }}>
      <div style={{ borderBottom: '1px solid #374151', height: 36, marginBottom: 4 }} />
      <span style={{ fontSize: 10, color: '#6b7280' }}>{label}</span>
    </div>
  )
}

// ── Estilos inline ────────────────────────────────────────────────────────────
const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '3px solid #be123c',
    paddingBottom: 10,
    marginBottom: 14,
  },
  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    background: '#be123c',
    color: '#fff',
    borderRadius: 8,
    fontWeight: 800,
    fontSize: 18,
    marginRight: 10,
    verticalAlign: 'middle',
  },
  logoName: { fontSize: 18, fontWeight: 800, color: '#111827', display: 'inline', verticalAlign: 'middle' },
  logoSub:  { fontSize: 10, color: '#6b7280', marginTop: 2 },
  docLabel: { fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' },
  docNumber: { fontSize: 20, fontWeight: 900, color: '#be123c', marginTop: 2 },

  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '4px 16px',
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: 6,
    padding: '10px 14px',
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#6b7280',
    marginBottom: 6,
    borderBottom: '1px solid #e5e7eb',
    paddingBottom: 4,
  },

  table: { width: '100%', borderCollapse: 'collapse', fontSize: 10, marginBottom: 12 },
  thead: { background: '#be123c', color: '#fff' },
  th: {
    padding: '6px 8px',
    textAlign: 'left',
    fontWeight: 700,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#fff',
  },
  td: {
    padding: '5px 8px',
    borderBottom: '1px solid #f3f4f6',
    color: '#111827',
    fontSize: 10,
  },

  summaryRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: 10,
    marginBottom: 20,
  },
  summaryBox: {
    border: '1px solid #e5e7eb',
    borderRadius: 6,
    padding: '8px 12px',
    textAlign: 'center',
    background: '#f9fafb',
  },
  summaryLabel: { fontSize: 9, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' },
  summaryValue: { fontSize: 20, fontWeight: 800, color: '#111827', marginTop: 2 },

  sigRow: {
    display: 'flex',
    gap: 24,
    marginBottom: 16,
  },

  footer: {
    borderTop: '1px solid #e5e7eb',
    paddingTop: 6,
    fontSize: 8,
    color: '#9ca3af',
    display: 'flex',
    justifyContent: 'space-between',
  },
}
