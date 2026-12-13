import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/**
 * Acorda o servidor Render (plano free dorme após 15min de inatividade).
 * Exibe um indicador de carregamento enquanto o servidor está acordando.
 */
export function useWakeUp() {
  const [awake, setAwake]     = useState(false)
  const [waking, setWaking]   = useState(false)

  useEffect(() => {
    setWaking(true)
    const controller = new AbortController()
    const timeout    = setTimeout(() => controller.abort(), 40000)

    fetch(`${API_URL}/api/health`, { signal: controller.signal })
      .then((r) => r.json())
      .then(() => setAwake(true))
      .catch(() => setAwake(true))   // mesmo com erro, libera o app
      .finally(() => { clearTimeout(timeout); setWaking(false) })

    return () => { clearTimeout(timeout); controller.abort() }
  }, [])

  return { awake, waking }
}
