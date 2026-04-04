export function Skeleton({ className = '' }) {
  return (
    <div
      className={`rounded-xl bg-gradient-to-r from-[var(--surface-soft)] via-[var(--deep)] to-[var(--surface-soft)] bg-[length:200%_100%] animate-shimmer ${className}`.trim()}
      aria-hidden
    />
  )
}
