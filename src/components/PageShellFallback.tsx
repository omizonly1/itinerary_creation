export function PageShellFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="animate-pulse space-y-6">
        <div className="h-14 w-64 rounded-2xl bg-[#ece2dc]" />
        <div className="h-44 rounded-2xl bg-[#f1e8e2]" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-48 rounded-2xl bg-[#f1e8e2]" />
          <div className="h-48 rounded-2xl bg-[#f1e8e2]" />
        </div>
      </div>
    </div>
  );
}

