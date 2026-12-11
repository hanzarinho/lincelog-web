import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { usePermission } from '@/hooks/usePermission'

/**
 * Wrapper de rota protegida.
 *
 * Props:
 *   roles    — array de roles permitidas para esta rota (opcional)
 *   module   — nome do módulo para verificação via MODULE_ACCESS (opcional)
 *   children — conteúdo a renderizar se autorizado
 *
 * Comportamentos:
 *   - Não autenticado        → redireciona para /login
 *   - Autenticado sem acesso → redireciona para /unauthorized
 */
export default function ProtectedRoute({ children, roles = [], module }) {
  const { user, loading } = useAuth()
  const { hasRole, canAccess } = usePermission()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Verifica por roles explícitas
  if (roles.length > 0 && !hasRole(...roles)) {
    return <Navigate to="/unauthorized" replace />
  }

  // Verifica por módulo
  if (module && !canAccess(module)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
