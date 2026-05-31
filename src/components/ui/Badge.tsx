const categoryColors: Record<string, string> = {
  Daily: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  Travel: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Work: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  Study: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  Food: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  Health: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
}

function getCategoryColor(category: string): string {
  return categoryColors[category] ?? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
}

interface BadgeProps {
  label: string
  onClick?: () => void
  isActive?: boolean
  className?: string
}

export function Badge({ label, onClick, isActive, className = '' }: BadgeProps) {
  const color = isActive
    ? 'bg-blue-600 text-white'
    : getCategoryColor(label)

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={[
          'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
          'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          color,
          className,
        ].join(' ')}
      >
        {label}
      </button>
    )
  }

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
        color,
        className,
      ].join(' ')}
    >
      {label}
    </span>
  )
}
