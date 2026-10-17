export default function ProdukLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300">
      <div className="flex justify-between items-center animate-pulse">
        <div className="h-8 w-48 bg-neutral-200 rounded-lg"></div>
        <div className="h-10 w-32 bg-neutral-200 rounded-lg"></div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-white border border-neutral-200 rounded-2xl h-48 p-4 space-y-3">
            <div className="h-24 bg-neutral-100 rounded-lg w-full"></div>
            <div className="h-4 w-3/4 bg-neutral-200 rounded"></div>
            <div className="h-4 w-1/2 bg-neutral-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
