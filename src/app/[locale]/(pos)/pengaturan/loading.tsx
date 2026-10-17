export default function SettingsLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300 max-w-4xl">
      <div className="h-8 w-48 bg-neutral-200 rounded-lg animate-pulse"></div>
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-12 bg-neutral-100 rounded-xl"></div>
          <div className="h-12 bg-neutral-100 rounded-xl"></div>
        </div>
        <div className="h-24 bg-neutral-100 rounded-xl"></div>
        <div className="h-12 w-32 bg-neutral-200 rounded-xl"></div>
      </div>
    </div>
  );
}
