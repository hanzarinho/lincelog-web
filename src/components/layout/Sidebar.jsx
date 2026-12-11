import { NavLink } from 'react-router-dom'
import { usePermission } from '@/hooks/usePermission'
import { useAuth } from '@/hooks/useAuth'
import clsx from 'clsx'
import {
  LayoutDashboard,
  ShoppingCart,
  PackageCheck,
  ClipboardList,
  Receipt,
  Truck,
  Boxes,
  Users,
  Settings,
  LogOut,
  ChevronRight,
} from 'lucide-react'

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/',
    icon: LayoutDashboard,
    module: 'dashboard',
  },
  {
    label: 'Ordem de Compra',
    to: '/purchase-orders',
    icon: ShoppingCart,
    module: 'purchase_orders',
  },
  {
    label: 'Recebimento',
    to: '/receiving',
    icon: PackageCheck,
    module: 'receiving',
  },
  {
    label: 'Pedidos',
    to: '/orders',
    icon: ClipboardList,
    module: 'orders',
  },
  {
    label: 'Faturamento',
    to: '/billing',
    icon: Receipt,
    module: 'billing',
  },
  {
    label: 'Expedição',
    to: '/expedition',
    icon: Truck,
    module: 'expedition',
  },
  {
    label: 'Produtos e Estoque',
    to: '/products',
    icon: Boxes,
    module: 'products',
  },
  {
    label: 'Clientes',
    to: '/clients',
    icon: Users,
    module: 'clients',
  },
  {
    label: 'Cadastros',
    to: '/master-data',
    icon: Settings,
    module: 'master_data',
  },
]

export default function Sidebar() {
  const { canAccess } = usePermission()
  const { user, logout } = useAuth()

  const visibleItems = NAV_ITEMS.filter((item) => canAccess(item.module))

  return (
    <aside className="sidebar-width fixed inset-y-0 left-0 z-30 flex flex-col bg-brand-900 text-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-5 border-b border-brand-800">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 font-bold text-sm">
          L
        </div>
        <span className="text-lg font-bold tracking-tight">LinceLog</span>
      </div>

      {/* Navegação */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-0.5">
          {visibleItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-700 text-white'
                      : 'text-brand-200 hover:bg-brand-800 hover:text-white'
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                <ChevronRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-50" />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Rodapé com usuário + logout */}
      <div className="border-t border-brand-800 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold uppercase">
            {user?.name?.charAt(0) ?? 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs capitalize text-brand-400">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-brand-300 transition-colors hover:bg-brand-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </aside>
  )
}
