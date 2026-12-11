import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/':               'Dashboard',
  '/purchase-orders': 'Ordens de Compra',
  '/receiving':      'Recebimento',
  '/orders':         'Pedidos',
  '/billing':        'Faturamento',
  '/expedition':     'Expedição',
  '/products':       'Produtos e Estoque',
  '/clients':        'Clientes',
  '/master-data':    'Cadastros',
}

export default function Header() {
  const { pathname } = useLocation()

  // Pega o título base (ignora sub-rotas como /orders/abc123)
  const baseRoute = '/' + pathname.split('/')[1]
  const title = PAGE_TITLES[baseRoute] ?? PAGE_TITLES[pathname] ?? 'LinceLog'

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b border-gray-200 bg-white px-6 shadow-sm">
      <h1 className="text-lg font-semibold text-gray-800">{title}</h1>
    </header>
  )
}
