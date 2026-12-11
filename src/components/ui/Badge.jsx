import clsx from 'clsx'

const variants = {
  // Status de pedidos
  pedido_gerado:    'bg-blue-100 text-blue-700',
  em_separacao:     'bg-yellow-100 text-yellow-700',
  separado:         'bg-indigo-100 text-indigo-700',
  pedido_com_falta: 'bg-orange-100 text-orange-700',
  em_rota:          'bg-purple-100 text-purple-700',
  entregue:         'bg-emerald-100 text-emerald-700',
  cancelado:        'bg-red-100 text-red-700',
  erro:             'bg-red-100 text-red-700',

  // Genéricos
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-yellow-100 text-yellow-700',
  danger:  'bg-red-100 text-red-700',
  info:    'bg-blue-100 text-blue-700',
}

const STATUS_LABELS = {
  pedido_gerado:    'Pedido Gerado',
  em_separacao:     'Em Separação',
  separado:         'Separado',
  pedido_com_falta: 'Com Falta',
  em_rota:          'Em Rota',
  entregue:         'Entregue',
  cancelado:        'Cancelado',
  erro:             'Erro',
  ativo:            'Ativo',
}

export default function Badge({ value, label, className }) {
  const display = label ?? STATUS_LABELS[value] ?? value
  const style   = variants[value] ?? variants.default

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        style,
        className
      )}
    >
      {display}
    </span>
  )
}
