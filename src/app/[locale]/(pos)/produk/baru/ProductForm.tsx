"use client";

import { useRef, useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Image as ImageIcon, Upload, X, Check } from "lucide-react";
import { useToast } from "@/components/pos/ToastProvider";

import { createProduct, updateProduct, createCategory } from "@/actions/product";

type Category = {
  id: string;
  name: string;
};

type ProductData = {
  id: string;
  name: string;
  categoryId: string;
  unit: string;
  price: number;
  barcode: string | null;
  description: string | null;
  imageUrl: string | null;
};

export default function ProductForm({
  locale,
  categories,
  product,
}: {
  locale: string;
  categories: Category[];
  product?: ProductData;
}) {
  const t = useTranslations("produk");
  const tc = useTranslations("common");
  const toast = useToast();

  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [uploadMethod, setUploadMethod] = useState<"url" | "file">("url");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [localCategories, setLocalCategories] = useState(categories);
  const [selectedCategoryId, setSelectedCategoryId] = useState(product?.categoryId ?? "");
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [addCategoryModalOpen, setAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const categoryPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (categoryPickerRef.current && !categoryPickerRef.current.contains(e.target as Node)) {
        setCategoryPickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCategory = localCategories.find((c) => c.id === selectedCategoryId);

  const filteredCategories = localCategories.filter((c) =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      toast.error(t("imageUrlNote"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function handleAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;

    setCategoryError("");

    startTransition(async () => {
      try {
        const newCategory = await createCategory(locale, name);
        setLocalCategories((prev) => [...prev, newCategory]);
        setSelectedCategoryId(newCategory.id);
        setNewCategoryName("");
        setAddCategoryModalOpen(false);
        setCategorySearch("");
        toast.success("Kategori berhasil ditambahkan!");
      } catch {
        setCategoryError(t("addFailed"));
        toast.error("Gagal menambahkan kategori.");
      }
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedCategoryId) {
      toast.error(t("selectCategory"));
      return;
    }

    const fd = new FormData(e.currentTarget);

    const input = {
      name: String(fd.get("name") || ""),
      categoryId: selectedCategoryId,
      unit: fd.get("unit") as never,
      price: Number(fd.get("price") || 0),
      barcode: String(fd.get("barcode") || ""),
      description: String(fd.get("description") || ""),
      imageUrl: String(fd.get("imageUrl") || ""),
    };

    startTransition(async () => {
      try {
        if (product) {
          await updateProduct(locale, product.id, input);
          toast.success("Produk berhasil diperbarui!");
        } else {
          await createProduct(locale, input);
          toast.success("Produk berhasil ditambahkan!");
        }

        router.push(`/${locale}/produk`);
        router.refresh();
      } catch {
        toast.error("Gagal menyimpan produk.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="w-full pb-10 space-y-4">
      {/* PRODUCT PHOTO */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
        <SectionHeader title={t("photoProduct")} icon={<IconImage />} />
        <div className="flex items-start gap-4">
          <div className="h-24 w-24 rounded-xl bg-neutral-50 border-2 border-dashed border-neutral-300 overflow-hidden shrink-0 flex items-center justify-center text-neutral-300">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt=""
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <ImageIcon className="w-7 h-7 text-neutral-300" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setUploadMethod("url")}
                className={`px-4 py-1 text-xs font-bold rounded-lg transition ${
                  uploadMethod === "url"
                    ? "bg-primary-900 text-white"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                URL
              </button>
              <button
                type="button"
                onClick={() => setUploadMethod("file")}
                className={`px-4 py-1 text-xs font-bold rounded-lg transition ${
                  uploadMethod === "file"
                    ? "bg-primary-900 text-white"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {t("chooseFile")}
              </button>
            </div>

            {uploadMethod === "url" ? (
              <>
                <input
                  name="imageUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="input"
                />
                <p className="text-[11px] text-neutral-400">{t("imageUrlNote")}</p>
              </>
            ) : (
              <>
                <input
                  name="imageUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  type="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-neutral-300 rounded-lg text-sm font-medium hover:bg-neutral-50 transition-colors"
                >
                  <Upload className="w-4 h-4 text-primary-700" />
                  {imageUrl ? t("changeFile") : t("chooseFile")}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <p className="text-[11px] text-neutral-400">{t("imageUrlNote")}</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* PRODUCT DATA */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
        <SectionHeader title={t("productData")} icon={<IconTag />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
          <Field label={t("name")}>
            <input
              name="name"
              required
              defaultValue={product?.name}
              className="input"
            />
          </Field>

          <Field label={t("category")}>
            <input type="hidden" name="categoryId" value={selectedCategoryId} />
            <div className="relative" ref={categoryPickerRef}>
              <input
                type="text"
                placeholder={t("selectCategory")}
                value={categoryPickerOpen ? categorySearch : (selectedCategory?.name || "")}
                onChange={(e) => setCategorySearch(e.target.value)}
                onFocus={() => {
                  setCategoryPickerOpen(true);
                  setCategorySearch("");
                }}
                onBlur={() => {
                  setTimeout(() => setCategoryPickerOpen(false), 150);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setCategoryPickerOpen(false);
                  }
                }}
                className="w-full px-3 py-2 pr-8 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-700/20 focus:border-primary-700"
              />
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />

              {categoryPickerOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-300 rounded-lg shadow-xl z-50 max-h-[260px] overflow-hidden flex flex-col">
                  <div className="flex-1 overflow-y-auto p-1">
                    {filteredCategories.length === 0 ? (
                      <div className="px-3 py-3 text-center text-sm text-neutral-500">
                        {categorySearch ? t("notFound") : t("noCategory")}
                      </div>
                    ) : (
                      filteredCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setSelectedCategoryId(category.id);
                            setCategoryPickerOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-sm rounded-md transition-colors ${selectedCategoryId === category.id ? "bg-primary-800 text-white font-medium" : "text-neutral-700 hover:bg-neutral-50"}`}
                        >
                          <span>{category.name}</span>
                          {selectedCategoryId === category.id && <Check className="w-3.5 h-3.5" />}
                        </button>
                      ))
                    )}
                  </div>
                  <div className="border-t border-neutral-100 p-1 bg-neutral-50/50 sticky bottom-0">
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setAddCategoryModalOpen(true);
                        setCategoryPickerOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-sm text-primary-700 bg-white border border-neutral-200 rounded-md hover:bg-primary-50 transition-colors font-semibold"
                    >
                      {t("addCategoryNew")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Field>

          <Field label={t("unit")}>
            <div className="relative">
              <select
                name="unit"
                required
                defaultValue={product?.unit ?? "pack"}
                className="input pr-8"
              >
                <option value="pack">{t("unitPack")}</option>
                <option value="box">{t("unitBox")}</option>
                <option value="renceng">{t("unitRenceng")}</option>
                <option value="pcs">{t("unitPcs")}</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
            </div>
          </Field>

          <Field label={t("barcode")}>
            <input
              name="barcode"
              defaultValue={product?.barcode ?? ""}
              className="input"
            />
          </Field>
        </div>
      </div>

      {/* PRICE */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
        <SectionHeader title={t("price")} icon={<IconPrice />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5">
          <Field label={t("price")}>
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-400 font-medium shrink-0">Rp</span>
              <input
                name="price"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                defaultValue={product?.price ?? ""}
                onChange={(e) => {
                  e.target.value = e.target.value.replace(/[^0-9]/g, "");
                }}
                className="input tabular-nums"
              />
            </div>
          </Field>
        </div>
      </div>

      {/* DESCRIPTION */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
        <SectionHeader title={t("description")} icon={<IconNote />} />
        <textarea
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className="input resize-none"
        />
      </div>

      {/* BUTTONS */}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-primary-900 text-white text-sm px-4 py-2 rounded-lg font-bold hover:bg-primary-950 transition-all disabled:opacity-50"
        >
          {isPending ? "..." : tc("save")}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          disabled={isPending}
          className="border border-neutral-300 bg-white text-neutral-700 text-sm px-4 py-2 rounded-lg font-bold hover:bg-neutral-50 transition-all disabled:opacity-50"
        >
          {tc("cancel")}
        </button>
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          padding: 0.5rem 0.625rem;
          font-size: 0.875rem;
          background: white;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .input:focus {
          border-color: #64748b;
          box-shadow: 0 0 0 2px rgba(100, 116, 139, 0.08);
        }
      `}</style>

      {/* MODAL TAMBAH KATEGORI */}
      {addCategoryModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center px-4">
          <div className="w-full max-w-[420px] bg-white rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-100">
              <h3 className="font-semibold text-neutral-800">{t("addCategoryTitle")}</h3>
              <button
                type="button"
                onClick={() => setAddCategoryModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-neutral-700">{t("categoryName")}</label>
                <input
                  type="text"
                  autoFocus
                  placeholder={t("categoryPlaceholder")}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  className="w-full px-3.5 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#263f60]/20"
                />
                {categoryError && <p className="text-xs text-red-500 font-medium">{categoryError}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3 px-5 py-3 bg-neutral-50/80 rounded-b-xl border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setAddCategoryModalOpen(false)}
                disabled={isPending}
                className="flex-1 px-4 py-2 border border-neutral-200 text-sm font-medium text-neutral-600 rounded-lg hover:bg-white transition-colors disabled:opacity-50"
              >
                {tc("cancel")}
              </button>
              <button
                type="button"
                onClick={handleAddCategory}
                disabled={isPending || !newCategoryName.trim()}
                className="flex-1 px-4 py-2 bg-[#263f60] text-white text-sm font-medium rounded-lg hover:bg-[#1a2c44] transition-colors disabled:opacity-50"
              >
                {isPending ? tc("saving") : tc("save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

function SectionHeader({
  title,
  icon,
}: {
  title: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-neutral-100">
      <div className="p-1.5 rounded-lg bg-primary-50 text-primary-700">
        {icon}
      </div>
      <span className="text-[11px] font-bold uppercase tracking-wider text-primary-800">
        {title}
      </span>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-[13px] font-semibold text-neutral-700 block mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function IconImage() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </svg>
  );
}

function IconTag() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41 11 22.99a2 2 0 0 1-2.83 0L2 16.83a2 2 0 0 1 0-2.83l9.58-9.58L20.59 13.41Z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  );
}

function IconPrice() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.5 15.5c.5 1 1.5 1.5 2.5 1.5 1.7 0 3-1 3-2.3 0-2.6-5.5-1-5.5-3.7 0-1.3 1.3-2.3 3-2.3 1 0 2 .5 2.5 1.5" />
      <path d="M12 6v1.3M12 16.7V18" />
    </svg>
  );
}

function IconNote() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
