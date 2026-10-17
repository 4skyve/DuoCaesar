export default function CategoryLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300">
      <div className="h-8 w-48 bg-neutral-200 rounded-lg animate-pulse"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white border border-neutral-200 rounded-2xl p-6 h-28">
            <div className="h-6 w-32 bg-neutral-200 rounded mb-2"></div>
            <div className="h-4 w-20 bg-neutral-100 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
