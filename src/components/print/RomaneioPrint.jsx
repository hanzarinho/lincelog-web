import { useEffect } from 'react'

/**
 * Layout de impressão do Romaneio / Manifesto de Carga.
 * Disparado pela página de Expedição após buscar os dados do endpoint /manifest.
 *
 * Props:
 *   manifest — objeto retornado por GET /api/routes/:id/manifest
 *   onClose  — callback para fechar após impressão
 */
export default function RomaneioPrint({ manifest, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print()
      const afterPrint = () => { onClose(); window.removeEventListener('afterprint', afterPrint) }
      window.addEventListener('afterprint', afterPrint)
    }, 300)
    return () => clearTimeout(timer)
  }, [onClose])

  const {
    route_number, carrier, driver, plate,
    created_at, total_orders, total_boxes, orders = [],
  } = manifest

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
            <p style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>ROMANEIO DE CARGA</p>
            <p style={{ fontSize: 18, fontWeight: 800, margin: '2px 0 0', color: '#1d4ed8' }}>
              {route_number}
            </p>
          </div>
        </div>
      </div>

      {/* Dados do roteiro */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16, fontSize: 11 }}>
        <InfoBox label="Transportadora" value={carrier ?? '—'} />
        <InfoBox label="Motorista" value={driver ?? '—'} />
        <InfoBox label="Placa do Veículo" value={plate ?? '—'} highlight />
        <InfoBox label="Data de Criação" value={created_at ? new Date(created_at).toLocaleDateString('pt-BR') : '—'} />
        <InfoBox label="Total de Pedidos" value={total_orders} />
        <InfoBox label="Total de Caixas" value={total_boxes} highlight />
      </div>

      {/* Tabela de notas / pedidos */}
      <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
        Relação de Notas Fiscais
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
        <thead>
          <tr style={{ background: '#1d4ed8', color: '#fff' }}>
            <th style={thStyle}>#</th>
            <th style={thStyle}>Nº Pedido</th>
            <th style={thStyle}>NF-e</th>
            <th style={thStyle}>Destinatário</th>
            <th style={thStyle}>Cidade / UF</th>
            <th style={{ ...thStyle, textAlign: 'right' }}>Volumes</th>
            <th style={{ ...thStyle, textAlign: 'center' }}>Recebido</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => (
            <tr key={order.order_number} style={{ background: idx % 2 === 0 ? '#f8fafc' : '#fff' }}>
              <td style={{ ...tdStyle, color: '#888' }}>{idx + 1}</td>
              <td style={{ ...tdStyle, fontWeight: 600 }}>{order.order_number}</td>
              <td style={tdStyle}>{order.nfe_number ?? '—'}</td>
              <td style={tdStyle}>{order.client ?? '—'}</td>
              <td style={tdStyle}>
                {[order.city, order.state].filter(Boolean).join(' / ') || '—'}
              </td>
              <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>{order.total_boxes ?? 0}</td>
              <td style={{ ...tdStyle, textAlign: 'center' }}>
                {/* Checkbox para conferência manual */}
                <div style={{ width: 14, height: 14, border: '1px solid #000', margin: '0 auto' }} />
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={{ background: '#1e3a8a', color: '#fff' }}>
            <td colSpan={5} style={{ ...tdStyle, fontWeight: 700, textAlign: 'right' }}>TOTAIS</td>
            <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 700 }}>{total_boxes}</td>
            <td style={tdStyle} />
          </tr>
        </tfoot>
      </table>

      {/* Assinaturas */}
      <div style={{ marginTop: 40, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, fontSize: 11 }}>
        <SignatureBox label="Responsável pela Expedição" />
        <SignatureBox label="Motorista" subtext={driver} />
        <SignatureBox label="Conferência de Embarque" />
      </div>

      {/* Rodapé */}
      <div style={{ marginTop: 20, borderTop: '1px solid #ccc', paddingTop: 8, fontSize: 9, color: '#999', display: 'flex', justifyContent: 'space-between' }}>
        <span>LinceLog — Documento gerado em {new Date().toLocaleString('pt-BR')}</span>
        <span>Roteiro: {route_number}</span>
      </div>
    </div>
  )
}

function InfoBox({ label, value, highlight }) {
  return (
    <div style={{
      border: `1px solid ${highlight ? '#1d4ed8' : '#d1d5db'}`,
      borderRadius: 6,
      padding: '6px 10px',
      background: highlight ? '#eff6ff' : '#f9fafb',
    }}>
      <p style={{ margin: 0, fontSize: 9, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </p>
      <p style={{ margin: '2px 0 0', fontWeight: 700, fontSize: 13, color: highlight ? '#1d4ed8' : '#111' }}>
        {value}
      </p>
    </div>
  )
}

function SignatureBox({ label, subtext }) {
  return (
    <div style={{ textAlign: 'center' }}>
      {subtext && (
        <p style={{ fontSize: 10, margin: '0 0 4px', color: '#374151' }}>{subtext}</p>
      )}
      <div style={{ borderBottom: '1px solid #000', height: 32, marginBottom: 4 }} />
      <span style={{ fontSize: 10, color: '#555' }}>{label}</span>
    </div>
  )
}

const thStyle = {
  padding: '5px 6px',
  textAlign: 'left',
  fontWeight: 600,
  fontSize: 9,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
}

const tdStyle = {
  padding: '4px 6px',
  borderBottom: '1px solid #e5e7eb',
  fontSize: 10,
}
