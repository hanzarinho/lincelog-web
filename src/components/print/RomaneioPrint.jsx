import { useEffect } from 'react'

/**
 * Abre uma nova janela com o romaneio formatado e dispara window.print().
 */
export default function RomaneioPrint({ manifest, onClose }) {
  useEffect(() => {
    const { route_number, carrier, driver, plate, created_at, total_orders, total_boxes, orders = [] } = manifest

    const date = created_at ? new Date(created_at).toLocaleDateString('pt-BR') : '—'

    const rows = orders.map((order, idx) => `
      <tr style="background:${idx % 2 === 0 ? '#f9fafb' : '#fff'}">
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;color:#6b7280;">${idx + 1}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;font-weight:600;">${order.order_number ?? '—'}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;">${order.nfe_number ?? '—'}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;">${order.client ?? '—'}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;">${[order.city, order.state].filter(Boolean).join(' / ') || '—'}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;text-align:right;font-weight:700;">${order.total_boxes ?? 0}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #f3f4f6;text-align:center;">
          <div style="width:14px;height:14px;border:1px solid #374151;margin:0 auto;"></div>
        </td>
      </tr>
    `).join('')

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Romaneio ${route_number ?? ''}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Arial', sans-serif; font-size: 11px; color: #111; background: #fff; padding: 15mm; }
    @media print { @page { size: A4; margin: 12mm 15mm; } body { padding: 0; } }

    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #be123c; padding-bottom: 10px; margin-bottom: 14px; }
    .logo-wrap { display: flex; align-items: center; gap: 10px; }
    .logo-box { width: 36px; height: 36px; background: #be123c; color: #fff; border-radius: 8px; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
    .logo-name { font-size: 18px; font-weight: 800; }
    .logo-sub  { font-size: 10px; color: #6b7280; margin-top: 2px; }
    .doc-label  { font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; text-align: right; }
    .doc-number { font-size: 22px; font-weight: 900; color: #be123c; text-align: right; margin-top: 2px; }

    .info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 14px; }
    .info-box { border: 1px solid #e5e7eb; border-radius: 6px; padding: 8px 12px; background: #f9fafb; }
    .info-box.highlight { border-color: #be123c; background: #fff1f2; }
    .info-label { font-size: 9px; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; }
    .info-label.red { color: #be123c; }
    .info-value { font-size: 14px; font-weight: 700; color: #111; margin-top: 2px; }
    .info-value.red { color: #be123c; }

    .section-title { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: #6b7280; margin-bottom: 6px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }

    table { width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 14px; }
    thead tr { background: #be123c; }
    th { padding: 6px 6px; text-align: left; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: #fff; }
    tfoot tr { background: #881337; }
    tfoot td { padding: 6px 6px; font-weight: 700; color: #fff; }

    .sig-row { display: flex; gap: 24px; margin-bottom: 16px; }
    .sig-box { flex: 1; text-align: center; }
    .sig-line { border-bottom: 1px solid #374151; height: 36px; margin-bottom: 4px; }
    .sig-label { font-size: 10px; color: #6b7280; }

    .footer { border-top: 1px solid #e5e7eb; padding-top: 6px; font-size: 8px; color: #9ca3af; display: flex; justify-content: space-between; }
  </style>
</head>
<body>

  <div class="header">
    <div class="logo-wrap">
      <div class="logo-box">L</div>
      <div>
        <div class="logo-name">LinceLog</div>
        <div class="logo-sub">Sistema de Gestão Logística</div>
      </div>
    </div>
    <div>
      <div class="doc-label">Romaneio de Carga</div>
      <div class="doc-number">${route_number ?? '—'}</div>
    </div>
  </div>

  <div class="info-grid">
    <div class="info-box"><div class="info-label">Transportadora</div><div class="info-value">${carrier ?? '—'}</div></div>
    <div class="info-box"><div class="info-label">Motorista</div><div class="info-value">${driver ?? '—'}</div></div>
    <div class="info-box highlight"><div class="info-label red">Placa do Veículo</div><div class="info-value red">${plate ?? '—'}</div></div>
    <div class="info-box"><div class="info-label">Data de Criação</div><div class="info-value">${date}</div></div>
    <div class="info-box"><div class="info-label">Total de Pedidos</div><div class="info-value">${total_orders ?? 0}</div></div>
    <div class="info-box highlight"><div class="info-label red">Total de Caixas</div><div class="info-value red">${total_boxes ?? 0}</div></div>
  </div>

  <div class="section-title">Relação de Notas Fiscais</div>
  <table>
    <thead>
      <tr>
        <th style="width:5%">#</th>
        <th style="width:16%">Nº Pedido</th>
        <th style="width:14%">NF-e</th>
        <th style="width:30%">Destinatário</th>
        <th style="width:16%">Cidade / UF</th>
        <th style="width:10%;text-align:right">Volumes</th>
        <th style="width:9%;text-align:center">Recebido</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="5" style="text-align:right">TOTAIS</td>
        <td style="text-align:right">${total_boxes ?? 0}</td>
        <td></td>
      </tr>
    </tfoot>
  </table>

  <div class="sig-row">
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Responsável pela Expedição</div></div>
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Motorista: ${driver ?? '—'}</div></div>
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Conferência de Embarque</div></div>
  </div>

  <div class="footer">
    <span>LinceLog — Documento gerado em ${new Date().toLocaleString('pt-BR')}</span>
    <span>Roteiro: ${route_number ?? '—'}</span>
  </div>

  <script>
    window.onload = function() {
      window.print();
      window.onafterprint = function() { window.close(); };
    };
  </script>
</body>
</html>`

    const win = window.open('', '_blank', 'width=900,height=700')
    if (!win) { alert('Permita popups para imprimir.'); onClose(); return }
    win.document.write(html)
    win.document.close()

    const checkClosed = setInterval(() => {
      if (win.closed) { clearInterval(checkClosed); onClose() }
    }, 500)

    return () => clearInterval(checkClosed)
  }, [manifest, onClose])

  return null
}
