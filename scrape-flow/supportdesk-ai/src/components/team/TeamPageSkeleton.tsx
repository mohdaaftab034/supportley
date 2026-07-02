export function TeamPageSkeleton() {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-shrink-0 px-6 py-5 border-b border-border/50">
        <div className="h-5 w-24 bg-muted rounded animate-pulse" />
        <div className="h-3 w-40 bg-muted rounded mt-2 animate-pulse" />
        <div className="flex gap-4 mt-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-8 w-24 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex items-center gap-4 p-4 border border-border/50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
              <div className="h-3 w-48 bg-muted rounded animate-pulse" />
            </div>
            <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
            <div className="h-6 w-8 bg-muted rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
