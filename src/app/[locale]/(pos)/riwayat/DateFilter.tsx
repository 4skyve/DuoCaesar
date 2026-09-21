"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Calendar, X } from "lucide-react";
import { useTranslations } from "next-intl";

export default function DateFilter({ startDate, endDate }: { startDate?: string; endDate?: string }) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(startDate ?? "");
  const [end, setEnd] = useState(endDate ?? "");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tr = useTranslations("riwayat");
  const t = useTranslations("laporan");
  const tc = useTranslations("common");
  const hasFilter = !!(startDate || endDate);

  function apply() {
    const params = new URLSearchParams(searchParams.toString());
    if (start) params.set("startDate", start);
    else params.delete("startDate");
    if (end) params.set("endDate", end);
    else params.delete("endDate");
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
  }

  function reset() {
    setStart("");
    setEnd("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("startDate");
    params.delete("endDate");
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition shadow-sm ${hasFilter ? "bg-primary-700 text-white border-primary-700" : "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50"} ${open ? "ring-2 ring-primary-700/20" : ""}`}
      >
        <Calendar className="w-4 h-4" />
        {tr("filterDate")}
        {hasFilter && <span className="w-2 h-2 rounded-full bg-white animate-pulse" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-[320px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl z-50 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-bold text-primary-800">{tr("filterDate")}</p>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-neutral-600">{t("from")}</label>
                <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/20 focus:border-primary-700" />
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-600">{t("to")}</label>
                <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/20 focus:border-primary-700" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={reset} className="flex-1 rounded-xl border border-neutral-200 bg-white py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50">Reset</button>
              <button onClick={apply} className="flex-1 rounded-xl bg-primary-700 py-2.5 text-sm font-semibold text-white hover:bg-primary-800">{t("apply")}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
