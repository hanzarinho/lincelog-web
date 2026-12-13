import { useEffect } from 'react'

/**
 * Abre uma nova janela com o pedido formatado e dispara window.print().
 * Usa uma janela isolada para evitar conflitos com o CSS do app.
 */
export default function OrderPrint({ order, onClose }) {
  useEffect(() => {
    const items  = order?.items ?? []
    const date   = order?.created_at
      ? new Date(order.created_at).toLocaleDateString('pt-BR')
      : '—'

    const totalQty = items.reduce((s, i) => s + Number(i.quantity ?? 0), 0)
      .toLocaleString('pt-BR', { maximumFractionDigits: 3 })

    const rows = items.length === 0
      ? `<tr><td colspan="6" style="text-align:center;padding:20px;color:#9ca3af;">Nenhum item no pedido.</td></tr>`
      : items.map((item, idx) => `
          <tr style="background:${idx % 2 === 0 ? '#f9fafb' : '#fff'}">
            <td style="padding:5px 8px;border-bottom:1px solid #f3f4f6;color:#6b7280;">${idx + 1}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #f3f4f6;font-family:monospace;font-size:10px;">${item.product_code ?? '—'}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #f3f4f6;font-weight:500;">${item.product_name ?? '—'}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #f3f4f6;text-align:center;">${item.unit ?? '—'}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #f3f4f6;text-align:right;font-weight:700;">${Number(item.quantity ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}</td>
            <td style="padding:5px 8px;border-bottom:2px solid #374151;text-align:right;">&nbsp;</td>
          </tr>
        `).join('')

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Pedido ${order?.order_number ?? ''}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Arial', sans-serif; font-size: 11px; color: #111; background: #fff; padding: 15mm; }
    @media print { @page { size: A4; margin: 12mm 15mm; } body { padding: 0; } }

    /* Cabeçalho */
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #be123c; padding-bottom: 10px; margin-bottom: 14px; }
    .logo-wrap { display: flex; align-items: center; gap: 10px; }
    .logo-box { width: 36px; height: 36px; background: #be123c; color: #fff; border-radius: 8px; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
    .logo-name { font-size: 18px; font-weight: 800; color: #111; }
    .logo-sub  { font-size: 10px; color: #6b7280; margin-top: 2px; }
    .doc-label { font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; text-align: right; }
    .doc-number { font-size: 22px; font-weight: 900; color: #be123c; text-align: right; margin-top: 2px; }

    /* Info grid */
    .info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px 20px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px; }
    .info-label { font-size: 9px; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; }
    .info-value { font-size: 11px; font-weight: 600; color: #111; }

    /* Seção */
    .section-title { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: #6b7280; margin-bottom: 6px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }

    /* Tabela */
    table { width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 12px; }
    thead tr { background: #be123c; color: #fff; }
    th { padding: 6px 8px; text-align: left; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #fff; }
    tfoot tr { background: #881337; color: #fff; }
    tfoot td { padding: 6px 8px; font-weight: 700; color: #fff; }

    /* Resumo */
    .summary { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 20px; }
    .summary-box { border: 1px solid #e5e7eb; border-radius: 6px; padding: 8px 12px; text-align: center; background: #f9fafb; }
    .summary-box.highlight { border-color: #be123c; background: #fff1f2; }
    .summary-label { font-size: 9px; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; }
    .summary-label.red { color: #be123c; }
    .summary-value { font-size: 20px; font-weight: 800; color: #111; margin-top: 2px; }
    .summary-value.red { color: #be123c; }

    /* Assinaturas */
    .sig-row { display: flex; gap: 24px; margin-bottom: 16px; }
    .sig-box { flex: 1; text-align: center; }
    .sig-line { border-bottom: 1px solid #374151; height: 36px; margin-bottom: 4px; }
    .sig-label { font-size: 10px; color: #6b7280; }

    /* Rodapé */
    .footer { border-top: 1px solid #e5e7eb; padding-top: 6px; font-size: 8px; color: #9ca3af; display: flex; justify-content: space-between; }
  </style>
</head>
<body>

  <!-- Cabeçalho -->
  <div class="header">
    <div class="logo-wrap">
      <div class="logo-box">L</div>
      <div>
        <div class="logo-name">LinceLog</div>
        <div class="logo-sub">Sistema de Gestão Logística</div>
      </div>
    </div>
    <div>
      <div class="doc-label">Pedido de Separação</div>
      <div class="doc-number">${order?.order_number ?? '—'}</div>
    </div>
  </div>

  <!-- Dados do pedido -->
  <div class="info-grid">
    <div><div class="info-label">Cliente</div><div class="info-value">${order?.client ?? '—'}</div></div>
    <div><div class="info-label">Cidade</div><div class="info-value">${order?.city ?? '—'}</div></div>
    <div><div class="info-label">Data</div><div class="info-value">${date}</div></div>
    <div><div class="info-label">Vendedor</div><div class="info-value">${order?.seller ?? '—'}</div></div>
    <div><div class="info-label">Nº Pedido</div><div class="info-value">${order?.order_number ?? '—'}</div></div>
    <div><div class="info-label">Status</div><div class="info-value">${(order?.status ?? '—').replace(/_/g, ' ')}</div></div>
    ${order?.notes ? `<div style="grid-column:1/-1"><div class="info-label">Observações</div><div class="info-value">${order.notes}</div></div>` : ''}
  </div>

  <!-- Itens -->
  <div class="section-title">Itens do Pedido</div>
  <table>
    <thead>
      <tr>
        <th style="width:5%">#</th>
        <th style="width:14%">Código</th>
        <th style="width:46%">Produto</th>
        <th style="width:8%;text-align:center">Un.</th>
        <th style="width:13%;text-align:right">Qtd. Pedida</th>
        <th style="width:14%;text-align:right">Qtd. Separada</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="4" style="text-align:right">TOTAL</td>
        <td style="text-align:right">${totalQty}</td>
        <td></td>
      </tr>
    </tfoot>
  </table>

  <!-- Resumo -->
  <div class="summary">
    <div class="summary-box">
      <div class="summary-label">Total de Produtos</div>
      <div class="summary-value">${items.length}</div>
    </div>
    <div class="summary-box">
      <div class="summary-label">Total de Unidades</div>
      <div class="summary-value">${totalQty}</div>
    </div>
    <div class="summary-box highlight">
      <div class="summary-label red">Total de Caixas</div>
      <div class="summary-value red">______</div>
    </div>
  </div>

  <!-- Assinaturas -->
  <div class="sig-row">
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Separador</div></div>
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Conferência de Volumes</div></div>
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Faturamento / Liberação</div></div>
  </div>

  <!-- Rodapé -->
  <div class="footer">
    <span>LinceLog — Documento gerado em ${new Date().toLocaleString('pt-BR')}</span>
    <span>Pedido: ${order?.order_number ?? '—'}</span>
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

    // Fecha o componente após a janela de impressão fechar
    const checkClosed = setInterval(() => {
      if (win.closed) { clearInterval(checkClosed); onClose() }
    }, 500)

    return () => clearInterval(checkClosed)
  }, [order, onClose])

  // Não renderiza nada na página principal
  return null
}
