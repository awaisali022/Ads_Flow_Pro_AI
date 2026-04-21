export function AdCardSkeleton() {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 animate-pulse">
      <div className="w-full h-48 bg-white/20 rounded-lg mb-4"></div>
      <div className="h-6 bg-white/20 rounded mb-2"></div>
      <div className="h-4 bg-white/20 rounded mb-2 w-3/4"></div>
      <div className="h-8 bg-white/20 rounded mb-4 w-1/2"></div>
      <div className="h-10 bg-white/20 rounded w-1/3"></div>
    </div>
  )
}

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <AdCardSkeleton key={i} />
      ))}
    </div>
  )
}