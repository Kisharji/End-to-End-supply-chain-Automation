interface LoadingSkeletonProps {
  variant?: 'card' | 'row' | 'dashboard'
}

export function LoadingSkeleton({ variant = 'card' }: LoadingSkeletonProps) {
  if (variant === 'dashboard') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-md" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="skeleton h-72 rounded-md lg:col-span-2" />
          <div className="skeleton h-72 rounded-md" />
        </div>
      </div>
    )
  }

  if (variant === 'row') {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-10 rounded-md" />
        ))}
      </div>
    )
  }

  return <div className="skeleton h-44 rounded-md" />
}
