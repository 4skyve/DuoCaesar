export default function RiwayatLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-neutral-200 rounded"></div>
          <div className="h-4 w-64 bg-neutral-200 rounded"></div>
        </div>
        <div className="h-10 w-28 bg-neutral-200 rounded"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-white border border-neutral-200 rounded-xl p-5 space-y-2">
            <div className="h-4 w-24 bg-neutral-200 rounded"></div>
            <div className="h-7 w-32 bg-neutral-200 rounded"></div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl h-96 p-5 space-y-4">
        <div className="h-6 w-40 bg-neutral-200 rounded"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-neutral-100 rounded"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
