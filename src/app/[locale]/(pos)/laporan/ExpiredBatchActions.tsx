"use client";

import { useTransition } from "react";
import { Trash2, RotateCcw } from "lucide-react";
import { resolveExpiredBatchAction } from "@/actions/expired";

type Props = {
  batchId: string;
  locale: string;
  isAdmin: boolean;
};

export default function ExpiredBatchActions({ batchId, locale, isAdmin }: Props) {
  const [isPending, startTransition] = useTransition();

  if (!isAdmin) return null;

  function handleAction(action: "dispose" | "return") {
    startTransition(async () => {
      try {
        await resolveExpiredBatchAction(batchId, action, locale);
      } catch (e) {
        console.error(e);
      }
    });
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        onClick={() => handleAction("dispose")}
        disabled={isPending}
        className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 transition"
      >
        <Trash2 className="h-3 w-3" />
        Musnahkan
      </button>
      <button
        type="button"
        onClick={() => handleAction("return")}
        disabled={isPending}
        className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-200 disabled:opacity-50 transition"
      >
        <RotateCcw className="h-3 w-3" />
        Retur
      </button>
    </div>
  );
}
