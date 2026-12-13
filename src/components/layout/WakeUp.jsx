import { useWakeUp } from '@/hooks/useWakeUp'

/**
 * Aguarda o servidor acordar antes de renderizar o app.
 * Necessário no plano free do Render (dorme após 15min sem requisições).
 */
export default function WakeUp({ children }) {
  const { waking } = useWakeUp()

  if (waking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
          <p className="text-sm font-medium text-gray-600">Iniciando servidor...</p>
          <p className="text-xs text-gray-400">Pode levar até 30 segundos na primeira abertura.</p>
        </div>
      </div>
    )
  }

  return children
}
