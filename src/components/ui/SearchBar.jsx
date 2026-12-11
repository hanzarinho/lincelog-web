import { Search, X } from 'lucide-react'
import clsx from 'clsx'

/**
 * Barra de busca com botão de limpar.
 * Props: value, onChange, placeholder, className
 */
export default function SearchBar({ value, onChange, placeholder = 'Buscar...', className }) {
  return (
    <div className={clsx('relative flex items-center', className)}>
      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={clsx(
          'h-9 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-8 text-sm',
          'placeholder:text-gray-400',
          'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500'
        )}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2 rounded p-0.5 text-gray-400 hover:text-gray-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
