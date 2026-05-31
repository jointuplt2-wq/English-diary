interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

const sizeMap = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' }

export function LoadingSpinner({ size = 'md', label }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center gap-2" role="status" aria-label={label ?? '로딩 중'}>
      <span
        className={[
          'animate-spin rounded-full border-2 border-blue-200 border-t-blue-600',
          sizeMap[size],
        ].join(' ')}
      />
      {label && <span className="text-sm text-gray-500">{label}</span>}
    </div>
  )
}
