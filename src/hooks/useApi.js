import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'

/**
 * Hook genérico para chamadas à API com loading/error automáticos.
 *
 * Uso:
 *   const { run, loading } = useApi()
 *   const data = await run(() => ordersApi.list({ status: 'pedido_gerado' }))
 *
 * @param {object} options
 * @param {boolean} options.showError  - Exibe toast de erro automaticamente (padrão: true)
 * @param {boolean} options.showSuccess - Exibe toast de sucesso automaticamente (padrão: false)
 * @param {string}  options.successMsg  - Mensagem de sucesso customizada
 */
export function useApi({ showError = true, showSuccess = false, successMsg = 'Operação realizada.' } = {}) {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const run = useCallback(async (apiFn) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiFn()
      if (showSuccess) toast.success(successMsg)
      return response.data
    } catch (err) {
      // Não mostra toast se foi erro 500 que o interceptor já vai retentar
      const status = err.response?.status
      const isRetrying = status >= 500 && (err.config?._retryCount ?? 0) < 3
      if (!isRetrying) {
        const message =
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Erro inesperado.'
        setError(message)
        if (showError) toast.error(message)
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [showError, showSuccess, successMsg])

  return { run, loading, error }
}
