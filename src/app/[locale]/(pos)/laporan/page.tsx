import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getTopSellingProducts, getLowInterestProducts } from "@/actions/product";
import { getSession } from "@/lib/auth";
import DateFilter from "../riwayat/DateFilter";
import ExportButtons from "./ExportButtons";
import PageHeader from "@/components/pos/PageHeader";
import ExpiredBatchActions from "./ExpiredBatchActions";
import { BarChart3 } from "lucide-react";

const PER_PAGE = 20;

function parseRange(from?: string, to?: string) {
  const now = new Date();

  const start = from
    ? new Date(`${from}T00:00:00`)
    : new Date(now.getFullYear(), now.getMonth(), 1);

  const end = to
    ? new Date(`${to}T23:59:59.999`)
    : new Date(now);

  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function formatDate(date: Date) {
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatShortDate(date: Date) {
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

function getDaysBetween(start: Date, end: Date) {
  const days: Date[] = [];

  const current = new Date(start);
  current.setHours(0, 0, 0, 0);

  const last = new Date(end);
  last.setHours(0, 0, 0, 0);

  while (current <= last) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
}

export default async function LaporanPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    from?: string;
    to?: string;
    tab?: string;
    page?: string;
    period?: string;
  }>;
}) {
  const { locale } = await params;

  const session = await getSession();
  const isAdmin = session?.role === "admin";

  const {
    from,
    to,
    tab = "penjualan",
    page,
    period,
  } = await searchParams;

  const t = await getTranslations({
    locale,
    namespace: "laporan",
  });

  const tc = await getTranslations({
    locale,
    namespace: "common",
  });

  const now = new Date();
  let finalFrom = from;
  let finalTo = to;
  let activePeriod = period || (from && to ? 'custom' : 'today');

  // Default: hari ini jika tidak ada parameter apapun
  if (!period && !from && !to) {
    activePeriod = 'today';
    finalFrom = now.toISOString().slice(0, 10);
    finalTo = now.toISOString().slice(0, 10);
  } else if (period) {
    if (period === "today") {
      finalFrom = now.toISOString().slice(0, 10);
      finalTo = now.toISOString().slice(0, 10);
    } else if (period === "week") {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Minggu
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6); // Sabtu (7 hari penuh)
      finalFrom = startOfWeek.toISOString().slice(0, 10);
      finalTo = endOfWeek.toISOString().slice(0, 10);
    } else if (period === "month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      finalFrom = startOfMonth.toISOString().slice(0, 10);
      finalTo = now.toISOString().slice(0, 10);
    } else if (period === "year") {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      finalFrom = startOfYear.toISOString().slice(0, 10);
      finalTo = now.toISOString().slice(0, 10);
    }
  }

  // Batas minimum: Juni 2026
  const minDate = new Date('2026-06-01');
  const { start, end } = parseRange(finalFrom, finalTo);
  
  if (start < minDate) {
    start.setTime(minDate.getTime());
  }

  const currentPage = Math.max(1, Number(page) || 1);

  /* TRANSAKSI */

  const transactions = await prisma.transaction.findMany({
    where: {
      createdAt: {
        gte: start,
        lte: end,
      },
      status: "completed",
    },
    include: {
      items: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  /*RINGKASAN PER HARI*/

  const dailyMap = new Map<
    string,
    {
      date: Date;
      transactions: number;
      items: number;
      revenue: number;
    }
  >();

  for (const transaction of transactions) {
    const date = new Date(transaction.createdAt);

    date.setHours(0, 0, 0, 0);

    const key = date.toISOString().slice(0, 10);

    const itemsSold = transaction.items.reduce(
      (total, item) => total + Number(item.qty),
      0
    );

    const revenue = Number(transaction.total);

    const existing = dailyMap.get(key);

    if (existing) {
      existing.transactions += 1;
      existing.items += itemsSold;
      existing.revenue += revenue;
    } else {
      dailyMap.set(key, {
        date,
        transactions: 1,
        items: itemsSold,
        revenue,
      });
    }
  }

  /* DATA HARI */

  const dailySales = getDaysBetween(start, end).map((date) => {
    const key = date.toISOString().slice(0, 10);

    return (
      dailyMap.get(key) ?? {
        date,
        transactions: 0,
        items: 0,
        revenue: 0,
      }
    );
  });

  const activeDailySales = dailySales.filter(row => row.revenue > 0);

  /*PAGINATION*/

  const totalEntries = activeDailySales.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalEntries / PER_PAGE)
  );

  const safePage = Math.min(
    currentPage,
    totalPages
  );

  const pageRows = activeDailySales
    .slice(
      (safePage - 1) * PER_PAGE,
      safePage * PER_PAGE
    )
    .reverse();

  /* RINGKASAN TOTAL */

  const totalRevenue = transactions.reduce((sum, tx) => sum + Number(tx.total), 0);
  const totalTransactions = transactions.length;
  const totalItems = transactions.reduce(
    (sum, tx) => sum + tx.items.reduce((t, item) => t + Number(item.qty), 0),
    0
  );
  const avgTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  /*
   DATA PER PERIODE
   Otomatis sesuaikan agregasi berdasarkan jarak tanggal
   */

  type PeriodData = {
    label: string;
    revenue: number;
    transactions: number;
    items: number;
  };

  const periodData: PeriodData[] = [];
  const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

  // Auto-aggregate: 
  // <= 7 hari: per hari
  // <= 60 hari: per hari
  // <= 365 hari: per minggu
  // > 365 hari: per bulan

  if (activePeriod === "today") {
    // Tampilan per jam untuk hari
    for (let i = 0; i < 24; i++) {
      const hourTransactions = transactions.filter(t => new Date(t.createdAt).getHours() === i);
      periodData.push({
        label: `${i.toString().padStart(2, '0')}:00`,
        revenue: hourTransactions.reduce((sum, tx) => sum + Number(tx.total), 0),
        transactions: hourTransactions.length,
        items: hourTransactions.reduce((sum, tx) => sum + tx.items.reduce((t, item) => t + Number(item.qty), 0), 0),
      });
    }
  } else if (activePeriod === "week") {
    // Tampilan 7 hari (Minggu-Sabtu atau hari ini ke belakang)
    const days = getDaysBetween(start, end);
    for (const day of days) {
      const daySales = dailySales.find(d => d.date.toDateString() === day.toDateString());
      periodData.push({
        label: formatShortDate(day),
        revenue: daySales?.revenue || 0,
        transactions: daySales?.transactions || 0,
        items: daySales?.items || 0,
      });
    }
  } else if (activePeriod === "month") {
    // Tampilan per minggu(1-4)
    // 1-7 (Minggu 1), 8-14 (Minggu 2), 15-21 (Minggu 3), 22-end (Minggu 4)
    const weeks = [
        { label: "W1", start: 1, end: 7 },
        { label: "W2", start: 8, end: 14 },
        { label: "W3", start: 15, end: 21 },
        { label: "W4", start: 22, end: 31 },
    ];
    for (const w of weeks) {
        const weekSales = dailySales.filter(d => d.date.getDate() >= w.start && d.date.getDate() <= w.end);
        periodData.push({
            label: w.label,
            revenue: weekSales.reduce((s, d) => s + d.revenue, 0),
            transactions: weekSales.reduce((s, d) => s + d.transactions, 0),
            items: weekSales.reduce((s, d) => s + d.items, 0),
        });
    }
  } else if (activePeriod === "year") {
    // Tampilan 12 bln
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    for (let i = 0; i < 12; i++) {
      const monthSales = dailySales.filter(d => d.date.getMonth() === i);
      periodData.push({
        label: monthNames[i],
        revenue: monthSales.reduce((s, d) => s + d.revenue, 0),
        transactions: monthSales.reduce((s, d) => s + d.transactions, 0),
        items: monthSales.reduce((s, d) => s + d.items, 0),
      });
    }
  } else {
    // Custom Range: Fallback ke per hari
    for (const day of dailySales) {
      periodData.push({
        label: formatShortDate(day.date),
        revenue: day.revenue,
        transactions: day.transactions,
        items: day.items,
      });
    }
  }

  /* URL*/

  function buildQuery({
    tab: nextTab = tab,
    page: nextPage = 1,
  }: {
    tab?: string;
    page?: number;
  } = {}) {
    const params = new URLSearchParams();

    if (from) {
      params.set("from", from);
    }

    if (to) {
      params.set("to", to);
    }

    if (nextTab !== "penjualan") {
      params.set("tab", nextTab);
    }

    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }

    const query = params.toString();

    return query ? `?${query}` : "";
  }

  /*DATA STOK*/

  const allActiveForStock = await prisma.product.findMany({
    where: {
      status: "active",
    },
    include: {
      batches: true,
    },
  });

  const lowStock = allActiveForStock
    .map((product) => ({
      ...product,
      stock: product.batches.reduce((sum, b) => sum + b.qty, 0),
    }))
    .filter((product) => product.stock <= 5)
    .sort((a, b) => a.stock - b.stock);

  /*DATA EXPIRED*/

  const now2 = new Date();

  const ninetyDaysLater = new Date(
    now2.getTime() + 90 * 24 * 60 * 60 * 1000
  );

  const [expiredBatches, expiringSoonBatches] = await Promise.all([
    prisma.stockBatch.findMany({
      where: {
        qty: { gt: 0 },
        expiredDate: { lt: now2 },
      },
      include: {
        product: true,
        purchaseItem: { include: { purchase: { include: { supplier: true } } } },
      },
      orderBy: { expiredDate: "asc" },
    }),
    prisma.stockBatch.findMany({
      where: {
        qty: { gt: 0 },
        expiredDate: { gte: now2, lte: ninetyDaysLater },
      },
      include: {
        product: true,
        purchaseItem: { include: { purchase: { include: { supplier: true } } } },
      },
      orderBy: { expiredDate: "asc" },
    }),
  ]);

  const mapBatch = (batch: typeof expiredBatches[number]) => ({
    id: batch.id,
    name: batch.product.name,
    productId: batch.productId,
    productName: batch.product.name,
    supplierName: batch.purchaseItem?.purchase?.supplier.name,
    batchCode: batch.purchaseItem?.purchase.purchaseNumber ?? batch.id.slice(-5),
    expiredDate: batch.expiredDate,
    stock: batch.qty,
  });

  const expired = expiredBatches.map(mapBatch);

  const expiringSoon = expiringSoonBatches.map(mapBatch);

  const fromValue = start.toISOString().slice(0, 10);
  const toValue = end.toISOString().slice(0, 10);

  /*DATA TERLARIS & KURANG DIMINATI*/

  const [topSelling, lowInterest] = await Promise.all([
    getTopSellingProducts(10),
    getLowInterestProducts(10),
  ]);

  /*RENDER*/

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        icon={<BarChart3 className="w-7 h-7 text-[#182235]" />}
      />

        {/* TAB + FILTER */}

        <div className="bg-white border border-neutral-300 rounded-xl overflow-visible">
          {/* TABS */}
          <div className="border-b border-neutral-300">

            <div className="flex">
              <Link
                href={buildQuery({
                  tab: "penjualan",
                  page: 1,
                })}
                className={`px-5 py-4 text-sm font-semibold border-b-2 ${
                  tab === "penjualan"
                    ? "text-primary-800 border-primary-800"
                    : "text-neutral-500 border-transparent"
                }`}
              >
                {t("tabPenjualan")}
              </Link>

              <Link
                href={buildQuery({
                  tab: "stok",
                  page: 1,
                })}
                className={`px-5 py-4 text-sm font-semibold border-b-2 ${
                  tab === "stok"
                    ? "text-primary-800 border-primary-800"
                    : "text-neutral-500 border-transparent"
                }`}
              >
                {t("tabStok")}
              </Link>

              <Link
                href={buildQuery({
                  tab: "kedaluwarsa",
                  page: 1,
                })}
                className={`px-5 py-4 text-sm font-semibold border-b-2 ${
                  tab === "kedaluwarsa"
                    ? "text-primary-800 border-primary-800"
                    : "text-neutral-500 border-transparent"
                }`}
              >
                {t("tabExpired")}
              </Link>

              <Link
                href={buildQuery({
                  tab: "terlaris",
                  page: 1,
                })}
                className={`px-5 py-4 text-sm font-semibold border-b-2 ${
                  tab === "terlaris"
                    ? "text-primary-800 border-primary-800"
                    : "text-neutral-500 border-transparent"
                }`}
              >
                {t("tabTopSelling")}
              </Link>
            </div>
        </div>

                {/* FILTER */}
                <div className="px-4 py-3.5 flex items-center justify-between flex-wrap gap-3 relative z-30 overflow-visible">
                  <form
                    method="get"
                    className="flex flex-wrap items-center gap-3"
                  >
                    <input
                      type="hidden"
                      name="tab"
                      value={tab}
                    />

                    {tab === "penjualan" && (
                        <>
                  <span className="text-sm font-semibold text-neutral-600 shrink-0">
                    {t("period")}:
                  </span>

                  <div className="flex flex-wrap gap-2 flex-1">
                    <button
                      type="submit"
                      name="period"
                      value="today"
                      className={`px-3 py-2 text-xs font-medium rounded-lg border ${activePeriod === 'today' ? 'bg-[#1F416B] text-white border-[#1F416B]' : 'border-neutral-300 bg-white hover:bg-neutral-50'} transition`}
                    >
                      {t("periodToday")}
                    </button>
                    <button
                      type="submit"
                      name="period"
                      value="week"
                      className={`px-3 py-2 text-xs font-medium rounded-lg border ${activePeriod === 'week' ? 'bg-[#1F416B] text-white border-[#1F416B]' : 'border-neutral-300 bg-white hover:bg-neutral-50'} transition`}
                    >
                      {t("periodWeek")}
                    </button>
                    <button
                      type="submit"
                      name="period"
                      value="month"
                      className={`px-3 py-2 text-xs font-medium rounded-lg border ${activePeriod === 'month' ? 'bg-[#1F416B] text-white border-[#1F416B]' : 'border-neutral-300 bg-white hover:bg-neutral-50'} transition`}
                    >
                      {t("periodMonth")}
                    </button>
                    <button
                      type="submit"
                      name="period"
                      value="year"
                      className={`px-3 py-2 text-xs font-medium rounded-lg border ${activePeriod === 'year' ? 'bg-[#1F416B] text-white border-[#1F416B]' : 'border-neutral-300 bg-white hover:bg-neutral-50'} transition`}
                    >
                      {t("periodYear")}
                    </button>
                  </div>

                        </>
                    )}
                  </form>

                  {tab === "penjualan" && (
                    <DateFilter startDate={fromValue} endDate={toValue} />
                  )}
                </div>

      </div>

      {/* PENJUALAN */}

      {tab === "penjualan" && (
        <>
          {/* RINGKASAN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="text-xs text-neutral-400 mb-1">{t("totalRevenueCard")}</div>
              <div className="text-2xl font-bold text-primary-800">
                {tc("currencyPrefix")} {totalRevenue.toLocaleString("id-ID")}
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="text-xs text-neutral-400 mb-1">{t("totalTransactionsCard")}</div>
              <div className="text-2xl font-bold text-primary-800">
                {totalTransactions}
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="text-xs text-neutral-400 mb-1">{t("totalItemsCard")}</div>
              <div className="text-2xl font-bold text-primary-800">
                {totalItems} pcs
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="text-xs text-neutral-400 mb-1">{t("avgTransactionCard")}</div>
              <div className="text-2xl font-bold text-primary-800">
                {tc("currencyPrefix")} {Math.round(avgTransaction).toLocaleString("id-ID")}
              </div>
            </div>
          </div>

          {/* TREN PENJUALAN - GRAFIK AREA SMOOTH (AREA CHART) */}
          <div className="bg-white border border-neutral-300 rounded-xl p-5">
            <h2 className="text-lg font-bold text-primary-800 mb-5">
              {t("salesTrend")}
            </h2>

            <div className="h-[300px] w-full border border-dashed border-neutral-200 rounded-lg bg-white p-4 flex flex-col justify-between overflow-hidden">
              {periodData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-sm text-neutral-400">
                  {tc("empty")}
                </div>
              ) : (
                <>
                  {(() => {
                    const maxVal = Math.max(...periodData.map((d) => d.revenue), 1);
                    const width = 1000;
                    const height = 220;
                    const paddingX = 30;
                    const paddingY = 30;

                    const points = periodData.map((d, i) => {
                      const x = paddingX + (i / Math.max(periodData.length - 1, 1)) * (width - paddingX * 2);
                      const y = height - paddingY - (d.revenue / maxVal) * (height - paddingY * 2);
                      return { x, y, data: d };
                    });

                    let pathD = `M ${points[0].x} ${points[0].y}`;
                    for (let i = 0; i < points.length - 1; i++) {
                      const curr = points[i];
                      const next = points[i + 1];
                      const cp1x = curr.x + (next.x - curr.x) / 2;
                      const cp1y = curr.y;
                      const cp2x = curr.x + (next.x - curr.x) / 2;
                      const cp2y = next.y;
                      pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
                    }

                    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

                    const getTooltipX = (x: number) => {
                      if (x < 80) return x + 10;
                      if (x > width - 80) return x - 90;
                      return x - 40;
                    };

                    // Tampilkan semua label untuk "today" (24 jam)
                    const labelStep = activePeriod === "today" ? 1 : (periodData.length > 12 ? Math.ceil(periodData.length / 12) : 1);

                    return (
                      <div className="relative w-full h-full flex flex-col">
                        <div className="flex-1 w-full relative">
                          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
                            <defs>
                              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.20" />
                                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            {/* Grid vertical & horizontal lines */}
                            <line x1={paddingX} y1={paddingY} x2={paddingX} y2={height - paddingY} stroke="#e5e7eb" strokeWidth="1" />
                            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#f3f4f6" strokeDasharray="3 3" />
                            <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="#f3f4f6" strokeDasharray="3 3" />
                            <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#e5e7eb" strokeWidth="1" />

                            {/* Filled Gradient Area */}
                            <path d={areaD} fill="url(#areaGradient)" />

                            {/* Smooth Line - Tipis */}
                            <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

                            {/* Data Points dengan Tooltip Putih dan Hover Vertical Guide Line */}
                            {points.map((pt, idx) => (
                              // Hanya render titik jika labelnya ditampilkan atau ada nilai
                              (idx % labelStep === 0 || pt.data.revenue > 0) && (
                                <g key={idx} className="group cursor-pointer">
                                  {/* Zona deteksi kursor (Invisible Full Height Trigger) */}
                                  <rect
                                    x={pt.x - (width / (periodData.length || 1)) / 2}
                                    y={paddingY}
                                    width={width / (periodData.length || 1)}
                                    height={height - paddingY * 2}
                                    fill="transparent"
                                    className="pointer-events-auto"
                                  />
                                  
                                  {/* Garis vertikal atas-bawah mengikuti cursor */}
                                  <line 
                                    x1={pt.x} y1={paddingY} x2={pt.x} y2={height - paddingY} 
                                    className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                                    stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" 
                                  />

                                  <circle cx={pt.x} cy={pt.y} r="4" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                  
                                  {/* Tooltip Putih Informasi Lengkap */}
                                  <foreignObject x={getTooltipX(pt.x)} y={Math.max(pt.y - 65, 0)} width="130" height="60" className="pointer-events-none overflow-visible">
                                    <div className="hidden group-hover:block bg-white border border-neutral-200 rounded-lg px-3 py-2 shadow-xl min-w-[110px]">
                                      <div className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">{pt.data.label}</div>
                                      <div className="text-[11px] font-bold text-[#6366f1] leading-tight mt-0.5">
                                        Rp {pt.data.revenue.toLocaleString("id-ID")}
                                      </div>
                                    </div>
                                  </foreignObject>
                                </g>
                              )
                            ))}
                          </svg>
                        </div>

                        {activePeriod === "today" ? (
                          <>
                            <div className="hidden md:flex justify-between items-center pt-2 px-1 text-[11px] text-neutral-500 border-t border-neutral-100 mt-1">
                              {periodData.map((d, i) => (
                                <span key={i} className="text-center flex-1 truncate">
                                  {d.label}
                                </span>
                              ))}
                            </div>
                            <div className="flex md:hidden justify-between items-center pt-2 px-1 text-[10px] text-neutral-500 border-t border-neutral-100 mt-1">
                              {periodData.map((d, i) => (
                                i % 3 === 0 ? (
                                  <span key={i} className="text-center flex-1 truncate">
                                    {d.label}
                                  </span>
                                ) : null
                              ))}
                            </div>
                          </>
                        ) : (
                          <div className="flex justify-between items-center pt-2 px-1 text-[11px] text-neutral-500 border-t border-neutral-100 mt-1">
                            {periodData.map((d, i) => (
                              i % labelStep === 0 ? (
                                <span key={i} className="text-center flex-shrink-0" style={{ width: `${100 / Math.ceil(periodData.length / labelStep)}%` }}>
                                  {d.label}
                                </span>
                              ) : null
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </div>

          {/* RINCIAN PENJUALAN */}

          <div className="bg-white border border-neutral-300 rounded-xl overflow-hidden">
            {/* TITLE */}
            <div className="px-5 py-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-primary-800">
                {t("salesDetail")}
              </h2>

              <ExportButtons 
                data={activeDailySales.map(row => ({
                  Tanggal: formatDate(row.date),
                  Transaksi: row.transactions,
                  Item: row.items,
                  Pendapatan: row.revenue
                }))}
                filename={`Laporan_Penjualan_${finalFrom}_${finalTo}`}
              />
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-50 border-y border-neutral-300">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 w-12">
                      No
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("tableDate")}
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("tableTotalTransactions")}
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("tableItemsSold")}
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("tableTotalRevenue")}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {pageRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-neutral-400"
                      >
                        {t("noSalesData")}
                      </td>
                    </tr>
                  ) : (
                    pageRows.map((row, idx) => (
                      <tr
                        key={row.date.toISOString()}
                        className="border-b border-neutral-200 last:border-0"
                      >
                        <td className="px-5 py-3.5 text-neutral-400 font-medium text-xs">
                          {(currentPage - 1) * PER_PAGE + idx + 1}
                        </td>

                        <td className="px-5 py-3.5 text-neutral-700">
                          {formatDate(row.date)}
                        </td>

                        <td className="px-5 py-3.5 text-neutral-700">
                          {row.transactions.toLocaleString(
                            "id-ID"
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-neutral-700">
                          {row.items.toLocaleString(
                            "id-ID"
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-right font-medium text-primary-800">
                          {tc("currencyPrefix")}{" "}
                          {row.revenue.toLocaleString(
                            "id-ID"
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

                {/* TOTAL */}
                {pageRows.length > 0 && (
                  <tfoot>
                    <tr className="bg-primary-50">
                      <td
                        colSpan={3}
                        className="px-5 py-3.5 font-semibold text-primary-800"
                      >
                        {t("totalThisPage")}
                      </td>

                      <td className="px-5 py-3.5 text-right font-bold text-primary-800">
                        {tc("currencyPrefix")}{" "}
                        {pageRows
                          .reduce(
                            (total, row) =>
                              total + row.revenue,
                            0
                          )
                          .toLocaleString("id-ID")}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* PAGINATION */}
            <div className="px-5 py-3.5 flex items-center justify-between">
              <p className="text-xs text-neutral-500">
                {t("showing")}{" "}
                {totalEntries === 0
                  ? 0
                  : (safePage - 1) * PER_PAGE + 1}
                -
                {Math.min(
                  safePage * PER_PAGE,
                  totalEntries
                )}{" "}
                {t("fromText")} {totalEntries} {t("entries")}
              </p>

              <div className="flex items-center gap-1">
                {/* PREVIOUS */}
                {safePage > 1 ? (
                  <Link
                    href={buildQuery({
                      page: safePage - 1,
                    })}
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                  >
                    ‹
                  </Link>
                ) : (
                  <span className="w-8 h-8 flex items-center justify-center rounded-md border border-neutral-200 text-neutral-300">
                    ‹
                  </span>
                )}

                {/* NUMBERS */}
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((pageNumber) => (
                  <Link
                    key={pageNumber}
                    href={buildQuery({
                      page: pageNumber,
                    })}
                    className={`w-8 h-8 flex items-center justify-center rounded-md text-sm ${
                      pageNumber === safePage
                        ? "bg-primary-800 text-white"
                        : "border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    {pageNumber}
                  </Link>
                ))}

                {/* NEXT */}
                {safePage < totalPages ? (
                  <Link
                    href={buildQuery({
                      page: safePage + 1,
                    })}
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                  >
                    ›
                  </Link>
                ) : (
                  <span className="w-8 h-8 flex items-center justify-center rounded-md border border-neutral-200 text-neutral-300">
                    ›
                  </span>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* STOK RENDAH */}

      {tab === "stok" && (
        <div className="bg-white border border-neutral-300 rounded-xl overflow-hidden">
          <div className="px-5 py-5">
            <h2 className="text-lg font-bold text-primary-800">
              {t("lowStockTitle")}
            </h2>

            <p className="text-sm text-neutral-500 mt-1">
              {t("lowStockDesc")}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary-50 border-y border-neutral-300">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 w-12">
                    No
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {t("colProduct")}
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {t("colBarcode")}
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {t("colStock")}
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {t("colStatus")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {lowStock.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-neutral-400"
                    >
                      {t("noLowStock")}
                    </td>
                  </tr>
                ) : (
                  lowStock.map((product, idx) => (
                    <tr
                      key={product.id}
                      className="border-b border-neutral-200"
                    >
                      <td className="px-5 py-3.5 text-neutral-400 font-medium text-xs">
                        {idx + 1}
                      </td>

                      <td className="px-5 py-3.5 font-medium text-primary-800">
                        {product.name}
                      </td>

                      <td className="px-5 py-3.5 text-neutral-500">
                        {product.barcode ?? "-"}
                      </td>

                      <td className="px-5 py-3.5 text-right font-semibold text-red-600">
                        {product.stock}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
                          {t("tabStok")}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KEDALUWARSA */}

      {tab === "kedaluwarsa" && (
        <div className="space-y-5">
          {/* EXPIRED */}
          <div className="bg-white border border-neutral-300 rounded-xl overflow-hidden">
            <div className="px-5 py-5">
              <h2 className="text-lg font-bold text-primary-800">
                {t("expiredTitle")}
              </h2>

              <p className="text-sm text-neutral-500 mt-1">
                {t("expiredDesc")}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-50 border-y border-neutral-300">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 w-12">
                      No
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colProduct")}
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colExpiryDate")}
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Aksi / Musnahkan
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {expired.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-12 text-center text-neutral-400"
                      >
                        {t("noExpired")}
                      </td>
                    </tr>
                  ) : (
                    expired.map((product, idx) => (
                      <tr
                        key={product.id}
                        className="border-b border-neutral-200"
                      >
                        <td className="px-5 py-3.5 text-neutral-400 font-medium text-xs">
                          {idx + 1}
                        </td>

                        <td className="px-5 py-3.5 font-medium text-primary-800">
                          {product.name}
                        </td>

                        <td className="px-5 py-3.5 text-neutral-500">
                          {product.expiredDate
                            ? formatDate(product.expiredDate)
                            : "-"}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <ExpiredBatchActions batchId={product.id} locale={locale} isAdmin={isAdmin} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* SEGERA EXPIRED */}
          <div className="bg-white border border-neutral-300 rounded-xl overflow-hidden">
            <div className="px-5 py-5">
              <h2 className="text-lg font-bold text-primary-800">
                {t("expiringSoonTitle")}
              </h2>

              <p className="text-sm text-neutral-500 mt-1">
                {t("expiringSoonDesc")}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-50 border-y border-neutral-300">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 w-12">
                      No
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colProduct")}
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colExpiryDate")}
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colStatus")}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {expiringSoon.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-12 text-center text-neutral-400"
                      >
                        {t("noExpiringSoon")}
                      </td>
                    </tr>
                  ) : (
                    expiringSoon.map((product, idx) => (
                      <tr
                        key={product.id}
                        className="border-b border-neutral-200"
                      >
                        <td className="px-5 py-3.5 text-neutral-400 font-medium text-xs">
                          {idx + 1}
                        </td>

                        <td className="px-5 py-3.5 font-medium text-primary-800">
                          {product.name}
                        </td>

                        <td className="px-5 py-3.5 text-right text-neutral-500">
                          {product.expiredDate
                            ? formatDate(product.expiredDate)
                            : "-"}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <span className="inline-flex rounded-full bg-secondary-50 px-3 py-1 text-xs font-medium text-secondary-600">
                            {t("expiringSoonTitle")}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TERLARIS & KURANG DIMINATI*/}

      {tab === "terlaris" && (
        <div className="space-y-5">
          {/* TERLARIS */}
          <div className="bg-white border border-neutral-300 rounded-xl overflow-hidden">
            <div className="px-5 py-5">
              <h2 className="text-lg font-bold text-primary-800">
                {t("topSellingTitle")}
              </h2>

              <p className="text-sm text-neutral-500 mt-1">
                {t("topSellingDesc")}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-50 border-y border-neutral-300">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 w-12">
                      No
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colProduct")}
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colTotalSold")}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {topSelling.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-5 py-12 text-center text-neutral-400"
                      >
                        {t("noSalesData")}
                      </td>
                    </tr>
                  ) : (
                    topSelling.map((item, index) => (
                      <tr
                        key={item.productId}
                        className="border-b border-neutral-200"
                      >
                        <td className="px-5 py-3.5 text-neutral-400 font-medium text-xs">
                          {index + 1}
                        </td>

                        <td className="px-5 py-3.5 font-medium text-primary-800">
                          {item.productName}
                        </td>

                        <td className="px-5 py-3.5 text-right font-semibold text-emerald-600">
                          {item.totalSold} pcs
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* KURANG DIMINATI */}
          <div className="bg-white border border-neutral-300 rounded-xl overflow-hidden">
            <div className="px-5 py-5">
              <h2 className="text-lg font-bold text-primary-800">
                {t("lowInterestTitle")}
              </h2>

              <p className="text-sm text-neutral-500 mt-1">
                {t("lowInterestDesc")}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-50 border-y border-neutral-300">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 w-12">
                      No
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colProduct")}
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t("colTotalSold")}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {lowInterest.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-5 py-12 text-center text-neutral-400"
                      >
                        {t("noProductData")}
                      </td>
                    </tr>
                  ) : (
                    lowInterest.map((item, idx) => (
                      <tr
                        key={item.productId}
                        className="border-b border-neutral-200"
                      >
                        <td className="px-5 py-3.5 text-neutral-400 font-medium text-xs">
                          {idx + 1}
                        </td>

                        <td className="px-5 py-3.5 font-medium text-primary-800">
                          {item.productName}
                        </td>

                        <td className="px-5 py-3.5 text-right font-semibold text-red-600">
                          {item.totalSold} pcs
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}