export default function LaporanLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300">
      <div className="h-8 w-48 bg-neutral-200 rounded-lg animate-pulse"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3">
            <div className="h-4 w-28 bg-neutral-200 rounded"></div>
            <div className="h-8 w-36 bg-neutral-200 rounded"></div>
          </div>
        ))}
      </div>
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4 animate-pulse">
        <div className="h-6 w-48 bg-neutral-200 rounded"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-neutral-100 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
