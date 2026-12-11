import { useNavigate } from 'react-router-dom'
import { ShieldOff } from 'lucide-react'

export default function Unauthorized() {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 text-center">
      <ShieldOff className="h-14 w-14 text-red-400" />
      <h1 className="text-2xl font-bold text-gray-800">Acesso Negado</h1>
      <p className="text-gray-500">Você não tem permissão para acessar esta página.</p>
      <button
        onClick={() => navigate('/')}
        className="mt-2 rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Voltar ao início
      </button>
    </div>
  )
}
