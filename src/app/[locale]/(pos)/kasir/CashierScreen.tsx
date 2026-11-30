"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useParams } from "next/navigation";
import ReceiptModal from "@/components/pos/ReceiptModal";
import { useTranslations } from "next-intl";
import { createPosTransaction, type BatchAllocation } from "@/actions/transaction";
import {
  LayoutGrid,
  List,
  Plus,
  Minus,
  CheckCircle2,
  Printer,
  ShoppingBag,
  PackageSearch,
  AlertCircle,
  X,
  Trash2
} from "lucide-react";

type BatchOption = {
  id: string;
  qty: number;
  expiredDate: Date | null | string;
  createdAt: Date | string;
  supplierName?: string;
  purchaseNumber?: string;
  purchasePrice?: number;
};

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  category: {
    name: string;
  };
  batches?: BatchOption[];
};

type SelectedBatch = {
  batchId: string;
  qty: number;
  source: "auto" | "manual";
};

function StockBadge({ stock, t }: { stock: number; t: (key: string) => string }) {
  if (stock <= 0) {
    return (
      <span className="absolute right-2 top-2 rounded-full bg-red-100/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-red-700 shadow-sm transition-all duration-200">
        {t("outOfStock")}
      </span>
    );
  }
  if (stock <= 10) {
    return (
      <span className="absolute right-2 top-2 rounded-full bg-amber-100/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-amber-700 shadow-sm transition-all duration-200">
        {t("lowStock")}: {stock}
      </span>
    );
  }
  return (
    <span className="absolute right-2 top-2 rounded-full bg-neutral-900/60 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm transition-all duration-200">
      {t("stockLabel")}: {stock}
    </span>
  );
}

function StockBadgeInline({ stock, t }: { stock: number; t: (key: string) => string }) {
  if (stock <= 0) {
    return (
      <span className="shrink-0 rounded-full bg-red-100 px-2 py-1 text-[10px] font-semibold text-red-700">
        {t("outOfStock")}
      </span>
    );
  }
  if (stock <= 10) {
    return (
      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-700">
        {t("lowStock")}: {stock}
      </span>
    );
  }
  return (
    <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-semibold text-neutral-600">
      {t("stockLabel")}: {stock}
    </span>
  );
}

const CASHIER_PRODUCT_PAGE_SIZE = 20;

function getPageNumbers(current: number, total: number): (number | "...")[] {
  const delta = 1;
  const range: (number | "...")[] = [];
  const left = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  range.push(1);
  if (left > 2) range.push("...");
  for (let i = left; i <= right; i++) range.push(i);
  if (right < total - 1) range.push("...");
  if (total > 1) range.push(total);

  return range;
}

export default function CashierScreen({
  products,
}: {
  products: Product[];
}) {
  const t = useTranslations("kasir");
  const tc = useTranslations("common");
  const { locale } = useParams<{ locale: string }>();

  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedBatches, setSelectedBatches] = useState<Record<string, SelectedBatch[]>>({});
  const [batchPopoverProductId, setBatchPopoverProductId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"" | "cash" | "transfer">("");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [lastTransactionId, setLastTransactionId] = useState<string | null>(
    null
  );
  const [showReceipt, setShowReceipt] = useState(false);
  const [stockWarning, setStockWarning] = useState<string | null>(null);
  const [stockModal, setStockModal] = useState<{
    show: boolean;
    productName: string;
    stock: number;
  } | null>(null);
  const [paidAmount, setPaidAmount] = useState<string>("");
  const cartScrollRef = useRef<HTMLDivElement>(null);
  const cartItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const previousCartIdsRef = useRef<string[]>([]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category.name))),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter(
      (p) => !categoryFilter || p.category.name === categoryFilter
    );
  }, [products, categoryFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / CASHIER_PRODUCT_PAGE_SIZE)
  );

  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice(
      (currentPage - 1) * CASHIER_PRODUCT_PAGE_SIZE,
      currentPage * CASHIER_PRODUCT_PAGE_SIZE
    );
  }, [filteredProducts, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter]);

  const cartLines = useMemo(() => {
    const lines: {
      product: Product;
      qty: number;
      selections: SelectedBatch[];
      allocation: BatchAllocation[] | null;
      suggestion: BatchAllocation[];
      deviation: string | null;
    }[] = [];

    for (const [productId, qty] of Object.entries(cart)) {
      if (qty <= 0) continue;
      const product = products.find((p) => p.id === productId);
      if (!product) continue;

      const batches = (product.batches ?? [])
        .filter((batch) => batch.qty > 0)
        .filter(
          (batch) =>
            !batch.expiredDate ||
            new Date(batch.expiredDate).getTime() > Date.now()
        )
        .sort((a, b) => {
          if (!a.expiredDate && !b.expiredDate)
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          if (!a.expiredDate) return 1;
          if (!b.expiredDate) return -1;
          return (
            new Date(a.expiredDate).getTime() -
            new Date(b.expiredDate).getTime() ||
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });

      const totalSellingStock = batches.reduce((sum, batch) => sum + batch.qty, 0);
      const clampedQty = Math.max(0, Math.min(qty, totalSellingStock));

      const suggestion = (() => {
        let remaining = clampedQty;
        return batches.flatMap((batch) => {
          if (remaining <= 0) return [];
          const allocationQty = Math.min(batch.qty, remaining);
          remaining -= allocationQty;
          return [{ batchId: batch.id, qty: allocationQty }];
        });
      })();
      const suggestedBatchId = suggestion[0]?.batchId ?? null;
      const manualSelections = selectedBatches[productId] ?? [];
      const selections: SelectedBatch[] =
        manualSelections.length > 0
          ? manualSelections
          : suggestion.map((s) => ({ ...s, source: "auto" }));
      const selectionQty = selections.reduce((sum, item) => sum + item.qty, 0);
      const allocation =
        selectionQty > 0
          ? selections.map((item) => ({
              batchId: item.batchId,
              qty: item.qty,
            }))
          : null;
      const deviation =
        manualSelections.length > 0 &&
        selectionQty === clampedQty
          ? manualSelections.some(
              (item, index) =>
                item.batchId ===
                suggestion[index]?.batchId
              )
            ? null
            : "non-fefo"
          : null;

      lines.push({
        product,
        qty: clampedQty,
        selections,
        allocation,
        suggestion,
        deviation: allocation && deviation === "non-fefo" ? "non-fefo" : null,
      });
    }

    return lines;
  }, [cart, products, selectedBatches]);

  const activePopoverLine = useMemo(
    () => cartLines.find((l) => l.product.id === batchPopoverProductId),
    [cartLines, batchPopoverProductId]
  );

  useEffect(() => {
    setCart((currentCart) => {
      const nextCart = { ...currentCart };
      let changed = false;
      for (const line of cartLines) {
        if (nextCart[line.product.id] !== line.qty) {
          nextCart[line.product.id] = line.qty;
          changed = true;
        }
      }
      if (!changed) return currentCart;
      return nextCart;
    });
  }, [cartLines]);

  useEffect(() => {
    const currentIds = cartLines.map((line) => line.product.id);
    const previousIds = previousCartIdsRef.current;
    const addedId = currentIds.find((id) => !previousIds.includes(id));

    if (addedId) {
      requestAnimationFrame(() => {
        cartItemRefs.current[addedId]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      });
    }

    previousCartIdsRef.current = currentIds;
  }, [cartLines]);

  const cartItemCount = cartLines.reduce((sum, l) => sum + l.qty, 0);
  const total = cartLines.reduce(
    (sum, l) => sum + l.product.price * l.qty,
    0
  );

  function addToCart(id: string) {
    const product = products.find((p) => p.id === id);
    const batches = sellingBatchesForProduct(product);
    const stock = batches.reduce((sum, batch) => sum + batch.qty, 0);
    setCart((c) => {
      const current = c[id] ?? 0;
      if (current >= stock) {
        setStockModal({
          show: true,
          productName: product?.name ?? "",
          stock,
        });
        return c;
      }
      return { ...c, [id]: current + 1 };
    });
  }

  function sellingBatchesForProduct(product?: Product): BatchOption[] {
    if (!product) return [];
    const now = Date.now();
    return (product.batches ?? [])
      .filter((batch) => batch.qty > 0)
      .filter(
        (batch) =>
          !batch.expiredDate ||
          new Date(batch.expiredDate).getTime() > now
      )
      .sort((a, b) => {
        if (!a.expiredDate && !b.expiredDate)
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (!a.expiredDate) return 1;
        if (!b.expiredDate) return -1;
        return (
          new Date(a.expiredDate).getTime() -
          new Date(b.expiredDate).getTime() ||
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      });
  }

  function changeQty(id: string, delta: number) {
    const product = products.find((p) => p.id === id);
    const batches = sellingBatchesForProduct(product);
    const stock = batches.reduce((sum, batch) => sum + batch.qty, 0);
    setCart((c) => {
      const next = Math.max(0, (c[id] ?? 0) + delta);
      if (next > stock) {
        setStockModal({
          show: true,
          productName: product?.name ?? "",
          stock,
        });
        return c;
      }
      return {
        ...c,
        [id]: next,
      };
    });
  }

  function removeFromCart(id: string) {
    setCart((c) => {
      const next = { ...c };
      delete next[id];
      return next;
    });
    setSelectedBatches((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function pay() {
    if (!paymentMethod) return;
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await createPosTransaction(
          locale,
          cartLines.map((l) => ({
            productId: l.product.id,
            qty: l.qty,
            batchAllocations: l.allocation ?? undefined,
          })),
          paymentMethod
        );
        setCart({});
        setSelectedBatches({});
        setMessage("OK");
        setLastTransactionId(result.id);
        setShowReceipt(true);
      } catch (e) {
        setMessage(
          e instanceof Error ? e.message : t("transactionError")
        );
      }
    });
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 lg:h-[calc(100vh-8rem)] min-w-0">
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-2.5 border border-neutral-200/80 shadow-sm transition-all duration-200 min-w-0">
          <div className="flex-1 gap-2 overflow-x-auto scrollbar-none py-0.5 flex min-w-0">
            <button
              onClick={() => setCategoryFilter(null)}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 active:scale-95 ${!categoryFilter
                ? "bg-primary-800 text-white shadow-sm ring-2 ring-primary-800/20"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900"
              }`}
            >
              {t("allItems")}
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 active:scale-95 ${categoryFilter === cat
                  ? "bg-primary-800 text-white shadow-sm ring-2 ring-primary-800/20"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900"
              }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-1">
            <button
              onClick={() => setViewMode("grid")}
              aria-label={t("gridView")}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 active:scale-95 ${viewMode === "grid"
                ? "bg-white text-primary-800 shadow-sm ring-1 ring-neutral-200/50"
                : "text-neutral-400 hover:text-neutral-700"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            <button
              onClick={() => setViewMode("list")}
              aria-label={t("listView")}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 active:scale-95 ${viewMode === "list"
                ? "bg-white text-primary-800 shadow-sm ring-1 ring-neutral-200/50"
                : "text-neutral-400 hover:text-neutral-700"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0 min-w-0 mt-4 flex-col w-full">
          {viewMode === "grid" ? (
            <div
              className="smooth-scroll grid gap-3 h-full overflow-y-auto pr-1 pb-4 scrollbar-thin w-full"
              style={{
                gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))",
                alignContent: "start",
              }}
            >
              {paginatedProducts.length === 0 && (
                <div className="col-span-full py-16 text-center">
                  <PackageSearch className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                  <p className="text-sm text-neutral-400">{tc("empty")}</p>
                </div>
              )}
              {paginatedProducts.map((p) => (
                <div
                  key={p.id}
                  className="group flex flex-col bg-white border border-neutral-200/90 rounded-2xl p-3 shadow-sm hover:shadow-md hover:border-primary-600/40 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="relative h-28 shrink-0 rounded-xl bg-neutral-100 mb-2.5 overflow-hidden">
                    <StockBadge stock={p.stock} t={t} />
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                        {t("noImage")}
                      </div>
                    )}
                  </div>

                  <div className="h-10 shrink-0 text-sm font-medium text-primary-900 line-clamp-2">
                    {p.name}
                  </div>

                  <div className="h-6 shrink-0 mt-1.5 text-base font-bold text-primary-700">
                    {tc("currencyPrefix")}
                    {p.price.toLocaleString("id-ID")}
                  </div>

                  <button
                    onClick={() => addToCart(p.id)}
                    disabled={p.stock <= 0}
                    className="mt-auto w-full shrink-0 flex items-center justify-center gap-1.5 bg-primary-800 text-white rounded-xl py-2 text-xs font-semibold shadow-sm hover:bg-primary-900 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t("add")}
                  </button>
                </div>
              ))}
              <div className="col-span-full mt-3 flex flex-col items-center justify-between gap-3 border-t border-neutral-100 pt-3 sm:flex-row">
                <p className="text-xs text-neutral-500 sm:text-sm">
                  {tc("showing")} {filteredProducts.length === 0 ? 0 : (currentPage - 1) * CASHIER_PRODUCT_PAGE_SIZE + 1}-{Math.min(currentPage * CASHIER_PRODUCT_PAGE_SIZE, filteredProducts.length)} {tc("fromText")} {filteredProducts.length} {tc("entries")}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    ‹
                  </button>
                  {getPageNumbers(currentPage, totalPages).map((p, i) =>
                    p === "..." ? (
                      <span key={`ellipsis-${i}`} className="flex h-8 w-8 items-center justify-center text-xs text-neutral-400">…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-medium transition ${p === currentPage ? "border-primary-800 bg-primary-800 text-white" : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"}`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="smooth-scroll flex flex-col gap-2.5 h-full overflow-y-auto pr-1 pb-4 scrollbar-thin">
              {paginatedProducts.length === 0 && (
                <div className="py-16 text-center">
                  <PackageSearch className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                  <p className="text-sm text-neutral-400">{tc("empty")}</p>
                </div>
              )}
              {paginatedProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-neutral-200/90 bg-white p-3 shadow-sm hover:shadow-md hover:border-primary-600/40 transition-all duration-200"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[9px] text-neutral-400">
                        {t("noImage")}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-primary-900">
                      {p.name}
                    </div>

                    <div className="text-xs text-neutral-400">
                      {p.category.name}
                    </div>

                    <div className="shrink-0 text-sm font-bold text-primary-700">
                      {tc("currencyPrefix")}
                      {p.price.toLocaleString("id-ID")}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StockBadgeInline stock={p.stock} t={t} />
                    <button
                      onClick={() => addToCart(p.id)}
                      disabled={p.stock <= 0}
                      className="p-2 bg-primary-800 text-white rounded-lg hover:bg-primary-900 active:scale-95 transition-all disabled:opacity-40"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="mt-3 flex flex-col items-center justify-between gap-3 border-t border-neutral-100 pt-3 sm:flex-row">
                <p className="text-xs text-neutral-500 sm:text-sm">
                  {tc("showing")} {filteredProducts.length === 0 ? 0 : (currentPage - 1) * CASHIER_PRODUCT_PAGE_SIZE + 1}-{Math.min(currentPage * CASHIER_PRODUCT_PAGE_SIZE, filteredProducts.length)} {tc("fromText")} {filteredProducts.length} {tc("entries")}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    ‹
                  </button>
                  {getPageNumbers(currentPage, totalPages).map((p, i) =>
                    p === "..." ? (
                      <span key={`ellipsis-${i}`} className="flex h-8 w-8 items-center justify-center text-xs text-neutral-400">…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-medium transition ${p === currentPage ? "border-primary-800 bg-primary-800 text-white" : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"}`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-sm transition-all duration-200 min-w-0 lg:w-[320px] lg:shrink-0 h-full overflow-hidden">
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-primary-800" />
            <h3 className="font-bold text-primary-900">{t("cart")}</h3>
          </div>

          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200/50 transition-all duration-200">
            {cartItemCount} {t("items")}
          </span>
        </div>

        <div ref={cartScrollRef} className="flex-1 space-y-2.5 overflow-y-auto pr-1 scrollbar-thin">
          {cartLines.length === 0 && (
            <div className="py-12 text-center">
              <ShoppingBag className="w-8 h-8 text-neutral-300 mx-auto mb-2 opacity-60" />
              <p className="text-sm text-neutral-400">
                {t("emptyCart")}
              </p>
            </div>
          )}

          {cartLines.map(({ product, qty, selections, allocation, deviation }) => (
            <div
              key={product.id}
              ref={(node) => {
                cartItemRefs.current[product.id] = node;
              }}
              className="relative group/item flex items-center justify-between text-sm bg-neutral-50/60 rounded-md p-2 pr-6 border border-neutral-100 transition-colors duration-150"
            >
              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                className="absolute top-1 right-1 h-4 w-4 flex items-center justify-center rounded text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700 transition"
                title="Hapus"
              >
                <X className="w-3 h-3" />
              </button>

              <div className="min-w-0 pr-2 flex-1">
                <div className="truncate font-medium text-primary-900">
                  {product.name}
                </div>
                <div className="text-[11px] font-semibold text-primary-700 mt-0.5">
                  {tc("currencyPrefix")}
                  {product.price.toLocaleString("id-ID")}
                </div>
                {allocation && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    {selections.map((s) => {
                      const b = product.batches?.find((x) => x.id === s.batchId);
                      const daysToExp = b?.expiredDate
                        ? Math.ceil((new Date(b.expiredDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                        : null;
                      const isNearExp = daysToExp !== null && daysToExp <= 30;
                      const expFormatted = b?.expiredDate
                        ? new Date(b.expiredDate).toLocaleDateString("id-ID")
                        : "-";
                      const batchCode = b?.purchaseNumber || (b?.id ? b.id.slice(-5) : "1");

                      return (
                        <button
                          key={s.batchId}
                          type="button"
                          onClick={() => setBatchPopoverProductId(product.id)}
                          title={t("chooseBatch")}
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium border whitespace-nowrap cursor-pointer transition hover:ring-1 hover:ring-primary-400 ${
                            isNearExp
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-neutral-100/80 text-neutral-700 border-neutral-200/60"
                          }`}
                        >
                          <span>B.{batchCode}</span>
                          <span className="text-neutral-300">|</span>
                          <span>Exp {expFormatted}</span>
                          <span className="text-neutral-300">|</span>
                          <span className="font-bold">{s.qty}x</span>
                        </button>
                      );
                    })}
                    {deviation && (
                      <span
                        title={t("deviationNonFefo")}
                        aria-label={t("deviationNonFefo")}
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold shrink-0"
                      >
                        !
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1 bg-white px-1 py-0.5 rounded-md border border-neutral-200">
                <button
                  onClick={() => changeQty(product.id, -1)}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 active:scale-90 transition-all duration-150"
                  aria-label={t("decreaseQuantity")}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center font-bold text-xs text-neutral-800">
                  {qty}
                </span>
                <button
                  onClick={() => changeQty(product.id, 1)}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 active:scale-90 transition-all duration-150"
                  aria-label={t("increaseQuantity")}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3.5 space-y-3.5 border-t border-neutral-100 pt-3.5">
          <div className="flex justify-between items-center text-sm font-bold text-primary-900">
            <span>{t("subtotal")}</span>

            <span className="text-base text-primary-800">
              {tc("currencyPrefix")} {total.toLocaleString("id-ID")}
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">
              {t("paymentMethod")}
            </label>

            <div className="relative">
              <select
                value={paymentMethod}
                onChange={(e) => {
                  const v = e.target.value;
                  setPaymentMethod(v === "transfer" ? "transfer" : v === "cash" ? "cash" : "");
                }}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-800/10 transition-all appearance-none"
              >
                <option value="">{t("choosePaymentMethod")}</option>
                <option value="cash">{t("cash")}</option>
                <option value="transfer">{t("transfer")}</option>
              </select>

              <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-neutral-400">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </div>
          </div>

          {paymentMethod === "cash" && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-neutral-600">
                {t("paymentAmount")}
              </label>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-800/10 transition-all"
                placeholder="0"
              />
              <div className="flex justify-between items-center text-xs font-medium">
                <span className="text-neutral-500">{t("change")}</span>
                <span className={`text-sm ${Number(paidAmount) - total >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {tc("currencyPrefix")} {Math.max(0, Number(paidAmount) - total).toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          )}

          {message && message !== "OK" && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-600 animate-fade-in flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5" />
              {message}
            </div>
          )}

          <button
            onClick={pay}
            disabled={cartLines.length === 0 || !paymentMethod || isPending || (paymentMethod === "cash" && Number(paidAmount) < total)}
            className="w-full rounded-xl bg-primary-800 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-900 active:scale-[0.98] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isPending ? tc("loading") : t("pay")}
          </button>

          {stockModal?.show && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in"
              onClick={() => setStockModal(null)}
            >
              <div
                className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl text-center space-y-4 border border-neutral-100"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <AlertCircle className="h-7 w-7" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-neutral-900">
                    {stockModal.stock <= 0 ? t("outOfStock") : "Stok Tidak Mencukupi"}
                  </h3>
                  <p className="text-sm text-neutral-600">
                    {stockModal.stock <= 0 ? (
                      <>
                        Stok produk{" "}
                        <span className="font-semibold text-neutral-800">{stockModal.productName}</span> telah habis.
                      </>
                    ) : (
                      <>
                        Jumlah pesanan melebihi sisa stok{" "}
                        <span className="font-semibold text-neutral-800">{stockModal.productName}</span>{" "}
                        ({stockModal.stock} tersisa).
                      </>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setStockModal(null)}
                  className="w-full rounded-xl bg-primary-800 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-900 transition active:scale-95"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}

          {showReceipt && lastTransactionId && (
            <ReceiptModal
              transactionId={lastTransactionId}
              paidAmount={paidAmount}
              onClose={() => {
                setShowReceipt(false);
                setLastTransactionId(null);
                setMessage(null);
                setPaidAmount("");
              }}
            />
          )}

          {activePopoverLine && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fade-in"
              onClick={() => setBatchPopoverProductId(null)}
            >
              <div
                className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl border border-neutral-100 space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div className="min-w-0 pr-2">
                    <h4 className="text-sm font-bold text-primary-900">{t("chooseBatch")}</h4>
                    <p className="text-xs text-neutral-500 truncate">
                      {activePopoverLine.product.name} (Total dipesan: {activePopoverLine.qty})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBatchPopoverProductId(null)}
                    className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                  {sellingBatchesForProduct(activePopoverLine.product).map((batch) => {
                    const selected = activePopoverLine.selections.find((s) => s.batchId === batch.id);
                    const qtyInBatch = selected?.qty ?? 0;
                    const isSuggested = activePopoverLine.suggestion.some((s) => s.batchId === batch.id);
                    const daysToExp = batch.expiredDate
                      ? Math.ceil((new Date(batch.expiredDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                      : null;
                    const expFormatted = batch.expiredDate
                      ? new Date(batch.expiredDate).toLocaleDateString("id-ID")
                      : "-";
                    const batchCode = batch.purchaseNumber || batch.id.slice(-5);

                    const handleIncrement = () => {
                      const currentSelections = [...activePopoverLine.selections];
                      const totalSelected = currentSelections.reduce((sum, s) => sum + s.qty, 0);

                      if (totalSelected >= activePopoverLine.qty) {
                        // Jika sudah pas dengan total qty belanjaan, kurangi dari batch lain yang bukan batch ini
                        const otherIdx = currentSelections.findIndex(
                          (s) => s.batchId !== batch.id && s.qty > 0
                        );
                        if (otherIdx !== -1) {
                          if (currentSelections[otherIdx].qty > 1) {
                            currentSelections[otherIdx] = {
                              ...currentSelections[otherIdx],
                              qty: currentSelections[otherIdx].qty - 1,
                              source: "manual",
                            };
                          } else {
                            currentSelections.splice(otherIdx, 1);
                          }
                        } else {
                          return; // Tidak ada batch lain yang bisa dialihkan
                        }
                      }

                      // Tambah ke batch target
                      const existIdx = currentSelections.findIndex((s) => s.batchId === batch.id);
                      if (existIdx !== -1) {
                        if (currentSelections[existIdx].qty < batch.qty) {
                          currentSelections[existIdx] = {
                            ...currentSelections[existIdx],
                            qty: currentSelections[existIdx].qty + 1,
                            source: "manual",
                          };
                        }
                      } else {
                        currentSelections.push({
                          batchId: batch.id,
                          qty: 1,
                          source: "manual",
                        });
                      }

                      setSelectedBatches((prev) => ({
                        ...prev,
                        [activePopoverLine.product.id]: currentSelections,
                      }));
                    };

                    const handleDecrement = () => {
                      const currentSelections = [...activePopoverLine.selections];
                      const existIdx = currentSelections.findIndex((s) => s.batchId === batch.id);
                      if (existIdx === -1 || currentSelections[existIdx].qty <= 0) return;

                      // Cari batch lain yang masih punya sisa stok untuk menampung alihan
                      const otherBatch = sellingBatchesForProduct(activePopoverLine.product).find(
                        (b) => {
                          if (b.id === batch.id) return false;
                          const allocated = currentSelections.find((s) => s.batchId === b.id)?.qty ?? 0;
                          return allocated < b.qty;
                        }
                      );

                      if (!otherBatch) return; // Tidak ada batch lain yang bisa menampung

                      // Kurangi dari batch target
                      if (currentSelections[existIdx].qty > 1) {
                        currentSelections[existIdx] = {
                          ...currentSelections[existIdx],
                          qty: currentSelections[existIdx].qty - 1,
                          source: "manual",
                        };
                      } else {
                        currentSelections.splice(existIdx, 1);
                      }

                      // Tambah ke otherBatch
                      const otherAllocIdx = currentSelections.findIndex((s) => s.batchId === otherBatch.id);
                      if (otherAllocIdx !== -1) {
                        currentSelections[otherAllocIdx] = {
                          ...currentSelections[otherAllocIdx],
                          qty: currentSelections[otherAllocIdx].qty + 1,
                          source: "manual",
                        };
                      } else {
                        currentSelections.push({
                          batchId: otherBatch.id,
                          qty: 1,
                          source: "manual",
                        });
                      }

                      setSelectedBatches((prev) => ({
                        ...prev,
                        [activePopoverLine.product.id]: currentSelections,
                      }));
                    };

                    const handleSelectAll = () => {
                      if (batch.qty < activePopoverLine.qty) return;
                      setSelectedBatches((prev) => ({
                        ...prev,
                        [activePopoverLine.product.id]: [
                          {
                            batchId: batch.id,
                            qty: activePopoverLine.qty,
                            source: "manual",
                          },
                        ],
                      }));
                    };

                    return (
                      <div
                        key={batch.id}
                        className={`p-3 rounded-xl border text-xs transition ${
                          qtyInBatch > 0
                            ? "border-primary-700 bg-primary-50 ring-1 ring-primary-700"
                            : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div
                            onClick={handleSelectAll}
                            className="space-y-0.5 cursor-pointer flex-1"
                            title="Klik untuk alihkan seluruh pesanan ke batch ini"
                          >
                            <div className="flex items-center gap-1.5 font-bold text-neutral-900">
                              <span>Batch {batchCode}</span>
                              {isSuggested && (
                                <span className="rounded bg-primary-100 text-primary-800 px-1.5 py-0.5 text-[9px] font-semibold">
                                  {t("fefoSuggested")}
                                </span>
                              )}
                              {daysToExp !== null && daysToExp <= 30 && (
                                <span className="rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[9px] font-semibold">
                                  &lt;30 hari
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-neutral-500">
                              Exp: {expFormatted} · Sisa Stok: {batch.qty}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-neutral-100/80 pt-2 mt-1">
                          <span className="text-[10px] text-neutral-500">
                            Diambil: <strong className="text-neutral-900">{qtyInBatch} pcs</strong>
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleDecrement}
                              disabled={qtyInBatch <= 0}
                              className="h-6 w-6 rounded bg-white border border-neutral-200 flex items-center justify-center hover:bg-neutral-100 disabled:opacity-40 transition"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-5 text-center font-bold text-xs">{qtyInBatch}</span>
                            <button
                              type="button"
                              onClick={handleIncrement}
                              disabled={qtyInBatch >= batch.qty}
                              className="h-6 w-6 rounded bg-primary-800 text-white flex items-center justify-center hover:bg-primary-900 disabled:opacity-40 transition"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBatches((prev) => {
                        const next = { ...prev };
                        delete next[activePopoverLine.product.id];
                        return next;
                      });
                      setBatchPopoverProductId(null);
                    }}
                    className="text-xs text-neutral-500 hover:text-primary-800 underline font-medium"
                  >
                    Reset ke Saran FEFO
                  </button>

                  <button
                    type="button"
                    onClick={() => setBatchPopoverProductId(null)}
                    className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 transition"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}