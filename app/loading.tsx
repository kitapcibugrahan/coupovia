export default function Loading() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-4">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-accent/20 border-t-accent"
        role="status"
        aria-label="Loading"
      />
      <p className="text-sm text-muted-foreground">Loading Coupovia…</p>
    </div>
  );
}
