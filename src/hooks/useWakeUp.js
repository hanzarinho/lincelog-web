import { useEffect, useState, useRef } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const PING_INTERVAL = 10 * 60 * 1000  // ping a cada 10 minutos para manter acordado

/**
 * Mantém o servidor Render acordado pingando periodicamente.
 * No plano free, o servidor dorme após 15min sem requisições.
 */
export function useWakeUp() {
  const [awake,  setAwake]  = useState(false)
  const [waking, setWaking] = useState(true)
  const intervalRef = useRef(null)

  const ping = async () => {
    try {
      const r = await fetch(`${API_URL}/api/health`, { signal: AbortSignal.timeout(40000) })
      if (r.ok) return true
    } catch {}
    return false
  }

  useEffect(() => {
    // Ping inicial para acordar
    ping().finally(() => { setAwake(true); setWaking(false) })

    // Ping periódico para manter acordado
    intervalRef.current = setInterval(ping, PING_INTERVAL)

    return () => clearInterval(intervalRef.current)
  }, [])

  return { awake, waking }
}
