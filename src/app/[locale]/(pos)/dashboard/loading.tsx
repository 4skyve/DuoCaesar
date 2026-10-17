export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* HEADER SKELETON */}
      <div className="space-y-2">
        <div className="h-7 w-48 bg-neutral-200 rounded-md"></div>
        <div className="h-4 w-64 bg-neutral-200 rounded-md"></div>
      </div>

      {/* TOP CARDS SKELETON */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 h-32 flex justify-between items-center">
          <div className="space-y-3 flex-1">
            <div className="h-4 w-28 bg-neutral-200 rounded"></div>
            <div className="h-8 w-40 bg-neutral-200 rounded"></div>
          </div>
          <div className="w-14 h-14 bg-neutral-100 rounded-2xl"></div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 h-32 flex justify-between items-center">
          <div className="space-y-3 flex-1">
            <div className="h-4 w-28 bg-neutral-200 rounded"></div>
            <div className="h-8 w-20 bg-neutral-200 rounded"></div>
          </div>
          <div className="w-14 h-14 bg-neutral-100 rounded-2xl"></div>
        </div>
      </div>

      {/* MIDDLE SECTION SKELETON */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-2xl h-64 p-5 space-y-4">
          <div className="h-5 w-32 bg-neutral-200 rounded"></div>
          <div className="space-y-3">
            <div className="h-8 bg-neutral-100 rounded"></div>
            <div className="h-8 bg-neutral-100 rounded"></div>
            <div className="h-8 bg-neutral-100 rounded"></div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-2xl h-64 p-5 space-y-4">
          <div className="h-5 w-32 bg-neutral-200 rounded"></div>
          <div className="space-y-3">
            <div className="h-8 bg-neutral-100 rounded"></div>
            <div className="h-8 bg-neutral-100 rounded"></div>
            <div className="h-8 bg-neutral-100 rounded"></div>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION SKELETON */}
      <div className="bg-white border border-neutral-200 rounded-2xl h-72 p-5 space-y-4">
        <div className="h-5 w-40 bg-neutral-200 rounded"></div>
        <div className="space-y-3">
          <div className="h-8 bg-neutral-100 rounded"></div>
          <div className="h-8 bg-neutral-100 rounded"></div>
          <div className="h-8 bg-neutral-100 rounded"></div>
        </div>
      </div>
    </div>
  );
}
