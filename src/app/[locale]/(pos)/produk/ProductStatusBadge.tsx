"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toggleProductStatus } from "@/actions/product";
import { useTranslations } from "next-intl";

export default function ProductStatusBadge({
  locale,
  id,
  status,
}: {
  locale: string;
  id: string;
  status: "active" | "inactive";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const tc = useTranslations("common");

  const isActive = status === "active";

  function handleClick() {
    const nextStatus = isActive ? "inactive" : "active";

    startTransition(async () => {
      try {
        await toggleProductStatus(locale, id, nextStatus);
        router.refresh();
      } catch (err) {
        console.error(err);
        alert("Gagal mengubah status produk.");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      title={isActive ? "Klik untuk nonaktifkan" : "Klik untuk aktifkan"}
      className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 text-[11px] font-medium transition disabled:opacity-50 ${
        isActive
          ? "bg-green-50 text-green-600 hover:bg-green-100"
          : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
      }`}
    >
      {isPending ? "..." : isActive ? tc("active") : tc("inactive")}
    </button>
  );
}
