import { useEffect } from 'react'

export default function OrderPrint({ order, onClose }) {
  useEffect(() => {
    const items = order?.items ?? []
    const date  = order?.created_at ? new Date(order.created_at).toLocaleDateString('pt-BR') : '—'
    const td    = 'padding:4px 6px;border-bottom:1px solid #f0f0f0'

    const hasPrice = items.some((i) => Number(i.price ?? 0) > 0)

    const subTotal = items.reduce((s, i) => {
      const qty = Number(i.quantity ?? 0), price = Number(i.price ?? 0)
      const disc = Number(i.discount ?? 0), ipi = Number(i.ipi ?? 0)
      const base = qty * price * (1 - disc / 100)
      return s + base + base * ipi / 100
    }, 0)

    const totalQty = items.reduce((s, i) => s + Number(i.quantity ?? 0), 0)

    const rows = items.map((item, idx) => {
      const qty = Number(item.quantity ?? 0), price = Number(item.price ?? 0)
      const disc = Number(item.discount ?? 0), ipi = Number(item.ipi ?? 0)
      const base = qty * price * (1 - disc / 100)
      const total = base + base * ipi / 100
      const bg = idx % 2 === 0 ? '#f9fafb' : '#fff'
      const priceCols = hasPrice ? `
        <td style="${td};text-align:right">${price > 0 ? price.toLocaleString('pt-BR', { minimumFractionDigits: 4 }) : '—'}</td>
        <td style="${td};text-align:right">${disc > 0 ? disc.toFixed(2) + '%' : '—'}</td>
        <td style="${td};text-align:right">${ipi > 0 ? ipi.toFixed(2) + '%' : '—'}</td>
        <td style="${td};text-align:right;font-weight:700">${total > 0 ? total.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '—'}</td>` : ''
      return `<tr style="background:${bg}">
        <td style="${td}">${idx + 1}</td>
        <td style="${td};font-family:monospace;font-size:10px">${item.product_code ?? '—'}</td>
        <td style="${td}">${item.product_name ?? '—'}</td>
        <td style="${td};text-align:center">${item.unit ?? '—'}</td>
        <td style="${td};text-align:right;font-weight:700">${qty.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}</td>
        ${priceCols}
      </tr>`
    }).join('')

    const priceHeaders = hasPrice ? `
      <th style="width:10%;text-align:right">Unitário</th>
      <th style="width:8%;text-align:right">Desc.(%)</th>
      <th style="width:7%;text-align:right">IPI (%)</th>
      <th style="width:10%;text-align:right">Total</th>` : ''

    const totaisHtml = hasPrice ? `
      <div style="display:flex;justify-content:flex-end;margin-bottom:8px">
        <table style="border:1px solid #ccc;min-width:260px;font-size:10px;border-collapse:collapse">
          <tr><td style="padding:3px 10px;border-bottom:1px solid #eee;color:#555">Sub-Total :</td>
              <td style="padding:3px 10px;border-bottom:1px solid #eee;text-align:right;font-weight:600">R$ ${subTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td></tr>
          <tr><td style="padding:3px 10px;border-bottom:1px solid #eee;color:#555">Frete :</td>
              <td style="padding:3px 10px;border-bottom:1px solid #eee;text-align:right;font-weight:600">0,00</td></tr>
          <tr><td style="padding:3px 10px;border-bottom:1px solid #eee;color:#555">Desconto em Valor :</td>
              <td style="padding:3px 10px;border-bottom:1px solid #eee;text-align:right;font-weight:600">0,00</td></tr>
          <tr><td style="padding:5px 10px;border-top:2px solid #000;font-size:12px;font-weight:900">Total do Pedido :</td>
              <td style="padding:5px 10px;border-top:2px solid #000;text-align:right;font-size:12px;font-weight:900">R$ ${subTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td></tr>
        </table>
      </div>` : ''

    const notesHtml = order?.notes
      ? `<div style="border:1px solid #ccc;padding:6px 10px;margin-bottom:6px;font-size:10px"><strong>Observações:</strong> ${order.notes}</div>`
      : ''

    const colspanBase = hasPrice ? 9 : 5

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Pedido ${order?.order_number ?? ''}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Arial,sans-serif;font-size:11px;color:#111;background:#fff;padding:10mm 12mm}
    @media print{@page{size:A4;margin:8mm 10mm}body{padding:0}}
    table{width:100%;border-collapse:collapse;font-size:10px;margin-bottom:6px}
    thead tr{background:#1a1a1a;color:#fff}
    th{padding:5px 6px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase}
    tfoot tr{background:#e5e7eb}
  </style>
</head>
<body>

<!-- Cabeçalho -->
<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:8px">
  <div style="display:flex;align-items:center;gap:10px">
    <div style="width:40px;height:40px;background:#be123c;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:#fff;flex-shrink:0">L</div>
    <div>
      <div style="font-size:14px;font-weight:700">LinceLog</div>
      <div style="font-size:10px;color:#555">Sistema de Gestão Logística</div>
    </div>
  </div>
  <div style="text-align:right">
    <div style="font-size:16px;font-weight:900;text-transform:uppercase">Pedido de Venda</div>
    <div style="font-size:10px;margin-top:4px;line-height:1.6">
      Data de Emissão : <strong>${date}</strong><br/>
      Pedido Nº : <strong>${order?.order_number ?? '—'}</strong>
    </div>
  </div>
</div>

<!-- Cliente -->
<div style="border:1px solid #ccc;padding:6px 10px;margin-bottom:6px;display:grid;grid-template-columns:1fr 1fr;gap:4px 16px">
  <div style="grid-column:1/-1">
    <span style="font-size:9px;color:#555;text-transform:uppercase">Cliente : </span>
    <span style="font-size:11px;font-weight:700">${order?.client ?? '—'}</span>
  </div>
  <div><span style="font-size:9px;color:#555;text-transform:uppercase">Cidade / UF : </span><strong>${order?.city ?? '—'}</strong></div>
  <div><span style="font-size:9px;color:#555;text-transform:uppercase">Data : </span><strong>${date}</strong></div>
</div>

<!-- Info -->
<div style="border:1px solid #ccc;border-top:none;padding:4px 10px;margin-bottom:6px;display:flex;gap:20px;font-size:10px">
  <div><span style="color:#555">Vendedor : </span><strong>${order?.seller ?? '—'}</strong></div>
  <div><span style="color:#555">Separador : </span><strong>${order?.separator ?? '—'}</strong></div>
  <div><span style="color:#555">Total de Caixas : </span><strong>${order?.total_boxes ?? '—'}</strong></div>
  <div><span style="color:#555">Status do Pedido : </span><strong>${(order?.status ?? '—').replace(/_/g, ' ')}</strong></div>
</div>

<!-- Itens -->
<table>
  <thead>
    <tr>
      <th style="width:4%">Item</th>
      <th style="width:11%">Código</th>
      <th style="width:${hasPrice ? '33%' : '62%'}">Descrição do Produto</th>
      <th style="width:5%;text-align:center">Un.</th>
      <th style="width:8%;text-align:right">Qtd.</th>
      ${priceHeaders}
    </tr>
  </thead>
  <tbody>${rows}</tbody>
  <tfoot>
    <tr>
      <td colspan="${hasPrice ? 4 : 3}" style="text-align:right;padding:5px 6px">
        Total — ${items.length} produto(s)
      </td>
      <td style="text-align:right;padding:5px 6px;font-weight:700">
        ${totalQty.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
      </td>
      ${hasPrice ? `
      <td colspan="3" style="padding:5px 6px"></td>
      <td style="text-align:right;padding:5px 6px;font-weight:700">
        R$ ${subTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      </td>` : ''}
    </tr>
  </tfoot>
</table>

${totaisHtml}
${notesHtml}

<!-- Confirmação -->
<div style="border:1px solid #ccc;padding:8px 12px;margin-top:6px;font-size:10px">
  CONFIRMO (AMOS) ESTE PEDIDO DE FORNECIMENTO COM TODAS AS CONDIÇÕES PROPOSTAS ACIMA.
</div>

<!-- Assinaturas -->
<div style="display:flex;gap:40px;margin-top:14px">
  <div style="flex:1;text-align:center">
    <div style="border-bottom:1px solid #000;height:28px;margin-bottom:3px"></div>
    <div style="font-size:9px;color:#555">_______ / _______ / _______</div>
  </div>
  <div style="flex:1;text-align:center">
    <div style="border-bottom:1px solid #000;height:28px;margin-bottom:3px"></div>
    <div style="font-size:9px;color:#555">CARIMBO E ASSINATURA DO COMPRADOR</div>
  </div>
</div>

<!-- Rodapé -->
<div style="margin-top:8px;border-top:1px solid #ccc;padding-top:5px;font-size:8px;color:#888;display:flex;justify-content:space-between">
  <span>LinceLog — Documento gerado em ${new Date().toLocaleString('pt-BR')}</span>
  <span>Pedido: ${order?.order_number ?? '—'}</span>
</div>

<script>window.onload=function(){window.print();window.onafterprint=function(){window.close()}}</script>
</body>
</html>`

    const win = window.open('', '_blank', 'width=900,height=700')
    if (!win) { alert('Permita popups para imprimir.'); onClose(); return }
    win.document.write(html)
    win.document.close()
    const t = setInterval(() => { if (win.closed) { clearInterval(t); onClose() } }, 500)
    return () => clearInterval(t)
  }, [order, onClose])

  return null
}
