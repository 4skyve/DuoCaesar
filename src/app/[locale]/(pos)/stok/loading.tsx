export default function PageLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 delay-300 p-6 animate-pulse">
      <div className="h-8 w-1/3 bg-neutral-200 rounded-lg"></div>
      <div className="h-64 bg-neutral-100 rounded-xl w-full"></div>
    </div>
  );
}
