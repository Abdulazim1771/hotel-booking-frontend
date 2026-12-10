export function LoadingText({ children = 'Loading…' }: { children?: string }) {
  return (
    <p role="status" className="py-6 text-sm font-bold text-muted-foreground">
      {children}
    </p>
  )
}
