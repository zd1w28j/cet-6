interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`
        animate-pulse rounded-xl
        bg-zinc-800 dark:bg-zinc-800 bg-zinc-200
        ${className}
      `.trim()}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#1f1f1f] dark:border-[#1f1f1f] border-zinc-200 bg-[#141414] dark:bg-[#141414] bg-white p-5">
      <Skeleton className="mb-3 h-4 w-3/4" />
      <Skeleton className="mb-2 h-3 w-full" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}
