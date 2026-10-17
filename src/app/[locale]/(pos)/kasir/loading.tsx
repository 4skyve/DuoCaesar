export default function KasirLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
        <div className="col-span-2 space-y-6">
          <div className="bg-[#182235]/10 border border-neutral-200 rounded-2xl h-16"></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white border border-neutral-200 rounded-2xl h-44 p-4 flex flex-col justify-between">
                <div className="h-20 bg-neutral-100 rounded-xl w-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                  <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-2xl h-[550px] p-5 flex flex-col justify-between">
           <div className="space-y-4">
            <div className="h-6 w-32 bg-neutral-200 rounded"></div>
            <div className="space-y-2">
              <div className="h-12 bg-neutral-100 rounded-xl"></div>
              <div className="h-12 bg-neutral-100 rounded-xl"></div>
            </div>
           </div>
           <div className="h-14 bg-[#182235]/10 rounded-xl"></div>
        </div>
      </div>
    </div>
  );
}
