import { useEffect } from 'react'

/**
 * Layout de impressão do Pedido para o separador.
 * Renderiza sobre a UI normal e dispara window.print() automaticamente.
 * Após fechar o diálogo de impressão, chama onClose() para desmontar.
 *
 * Props:
 *   order   — objeto do pedido com items[]
 *   onClose — callback para fechar o componente
 */
export default function OrderPrint({ order, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
      // Fecha após a impressão (ou cancelamento)
      const afterPrint = () => { onClose(); window.removeEventListener('afterprint', afterPrint) }
      window.addEventListener('afterprint', afterPrint)
    }, 300)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="print-content">
      <style>{`
        @media print {
          @page { size: A4; margin: 15mm; }
        }
      `}</style>

      {/* Cabeçalho */}
      <div style={{ borderBottom: '2px solid #000', paddingBottom: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>LinceLog</h1>
            <p style={{ fontSize: 11, color: '#555', margin: '2px 0 0' }}>Sistema de Gestão Logística</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>PEDIDO DE SEPARAÇÃO</p>
            <p style={{ fontSize: 18, fontWeight: 800, margin: '2px 0 0', color: '#be123c' }}>
              {order.order_number}
            </p>
          </div>
        </div>
      </div>

      {/* Dados do cliente */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16, fontSize: 11 }}>
        <div>
          <strong>Cliente:</strong> {order.client ?? '—'}
        </div>
        <div>
          <strong>Cidade:</strong> {order.city ?? '—'}
        </div>
        <div>
          <strong>Vendedor:</strong> {order.seller ?? '—'}
        </div>
        <div>
          <strong>Data:</strong>{' '}
          {order.created_at ? new Date(order.created_at).toLocaleDateString('pt-BR') : '—'}
        </div>
        {order.notes && (
          <div style={{ gridColumn: '1 / -1' }}>
            <strong>Observações:</strong> {order.notes}
          </div>
        )}
      </div>

      {/* Itens do pedido */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
        <thead>
          <tr style={{ background: '#be123c', color: '#fff' }}>
            <th style={thStyle}>Código</th>
            <th style={thStyle}>Produto</th>
            <th style={{ ...thStyle, textAlign: 'right' }}>Un.</th>
            <th style={{ ...thStyle, textAlign: 'right' }}>Qtd. Pedida</th>
            <th style={{ ...thStyle, textAlign: 'right' }}>Qtd. Separada</th>
          </tr>
        </thead>
        <tbody>
          {(order.items ?? []).map((item, idx) => (
            <tr key={item.id ?? idx} style={{ background: idx % 2 === 0 ? '#f8fafc' : '#fff' }}>
              <td style={tdStyle}>{item.product_code ?? '—'}</td>
              <td style={tdStyle}>{item.product_name ?? '—'}</td>
              <td style={{ ...tdStyle, textAlign: 'right' }}>{item.unit ?? '—'}</td>
              <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>
                {Number(item.quantity).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
              </td>
              <td style={{ ...tdStyle, textAlign: 'right', borderBottom: '1px solid #000', minWidth: 80 }}>
                {/* Espaço para o separador preencher à mão */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Rodapé de assinatura */}
      <div style={{ marginTop: 40, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, fontSize: 11 }}>
        <SignatureBox label="Separador" />
        <SignatureBox label="Total de Caixas" />
        <SignatureBox label="Conferência / Faturamento" />
      </div>

      {/* Rodapé da página */}
      <div style={{ marginTop: 20, borderTop: '1px solid #ccc', paddingTop: 8, fontSize: 9, color: '#999', display: 'flex', justifyContent: 'space-between' }}>
        <span>LinceLog — Documento gerado em {new Date().toLocaleString('pt-BR')}</span>
        <span>Pedido: {order.order_number}</span>
      </div>
    </div>
  )
}

function SignatureBox({ label }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ borderBottom: '1px solid #000', height: 32, marginBottom: 4 }} />
      <span style={{ fontSize: 10, color: '#555' }}>{label}</span>
    </div>
  )
}

const thStyle = {
  padding: '6px 8px',
  textAlign: 'left',
  fontWeight: 600,
  fontSize: 10,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
}

const tdStyle = {
  padding: '5px 8px',
  borderBottom: '1px solid #e5e7eb',
}
