"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { useTranslations } from "next-intl";

export default function CategoryFilter({
  categories,
  currentCategory
}: {
  categories: { id: string; name: string }[];
  currentCategory?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("produk");

  const handleFilter = (categoryId?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId) {
      params.set("category", categoryId);
    } else {
      params.delete("category");
    }
    params.delete("page");

    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  return (
    <div className={`flex items-center gap-2 flex-wrap ${isPending ? "opacity-50" : ""}`}>
      <button
        onClick={() => handleFilter()}
        className={`text-sm px-4 py-2 rounded-full font-medium border transition-colors ${!currentCategory
          ? "bg-primary-800 text-white border-primary-800"
          : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
          }`}
      >
        {t("allCategories")}
      </button>

      {categories.map((c) => (
        <button
          key={c.id}
          onClick={() => handleFilter(c.id)}
          className={`text-sm px-4 py-2 rounded-full font-medium border transition-colors ${currentCategory === c.id
            ? "bg-primary-800 text-white border-primary-800"
            : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
            }`}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
