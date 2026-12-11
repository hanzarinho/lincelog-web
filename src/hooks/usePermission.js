import { useAuth } from './useAuth'

// Mapa de quais roles têm acesso a cada módulo
const MODULE_ACCESS = {
  dashboard:       ['comprador', 'vendedor', 'operador', 'faturamento', 'adm'],
  purchase_orders: ['comprador', 'adm'],
  receiving:       ['comprador', 'adm'],
  products:        ['comprador', 'vendedor', 'faturamento', 'adm'],
  orders:          ['vendedor', 'faturamento', 'operador', 'adm'],
  billing:         ['faturamento', 'adm'],
  expedition:      ['faturamento', 'adm'],
  clients:         ['vendedor', 'faturamento', 'adm'],
  master_data:     ['adm'],
  users:           ['adm'],
}

/**
 * Verifica se o usuário logado tem acesso a uma ou mais roles.
 *
 * Uso:
 *   const { hasRole, canAccess } = usePermission()
 *   hasRole('adm')                   → boolean
 *   hasRole('faturamento', 'adm')    → boolean (qualquer uma)
 *   canAccess('billing')             → boolean
 */
export function usePermission() {
  const { user } = useAuth()

  const hasRole = (...roles) => {
    if (!user) return false
    return roles.includes(user.role)
  }

  const canAccess = (module) => {
    if (!user) return false
    const allowed = MODULE_ACCESS[module] ?? []
    return allowed.includes(user.role)
  }

  return { hasRole, canAccess, role: user?.role }
}
