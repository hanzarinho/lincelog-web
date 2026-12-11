import { useContext } from 'react'
import { AuthContext } from '@/contexts/AuthContext'

/**
 * Hook para consumir o contexto de autenticação.
 * Uso: const { user, login, logout, loading } = useAuth()
 */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
