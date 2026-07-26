export default function SearchLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-accent/20 border-t-accent"
        role="status"
        aria-label="Loading search results"
      />
      <p className="text-sm text-muted-foreground">Searching products…</p>
    </div>
  );
}
