export default function PenggunaLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300">
      <div className="flex justify-between items-center animate-pulse">
        <div className="h-8 w-48 bg-neutral-200 rounded-lg"></div>
        <div className="h-10 w-32 bg-neutral-200 rounded-lg"></div>
      </div>
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-4 animate-pulse">
        <div className="h-6 w-36 bg-neutral-200 rounded"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-neutral-100 rounded-xl w-full"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
