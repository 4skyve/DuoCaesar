import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import DateFilter from "./DateFilter";
import RiwayatRowActions from "./RiwayatRowActions";
import RiwayatSortSelect from "./RiwayatSortSelect";
import KasirFilterSelect from "./KasirFilterSelect";
import PaymentFilterSelect from "./PaymentFilterSelect";
import PageHeader from "@/components/pos/PageHeader";
import { Receipt } from "lucide-react";

export default async function RiwayatPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    page?: string;
    sort?: string;
    kasirId?: string;
    payment?: string;
    startDate?: string;
    endDate?: string;
    q?: string;
  }>;
}) {
  const [{ locale }, { page, sort, kasirId, payment, startDate, endDate, q }, session] =
    await Promise.all([params, searchParams, getSession()]);

  if (!session) redirect(`/${locale}/login`);

  const isAdmin = session.role === "admin";

  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "riwayat" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  const currentPage = Math.max(1, Number(page) || 1);
  const perPage = 15;

  const currentSort = ["newest", "oldest", "total-high", "total-low"].includes(
    sort ?? ""
  )
    ? sort!
    : "newest";

  const orderBy =
    currentSort === "oldest"
      ? { createdAt: "asc" as const }
      : currentSort === "total-high"
        ? { total: "desc" as const }
        : currentSort === "total-low"
          ? { total: "asc" as const }
          : { createdAt: "desc" as const };

  // Filter: kasir hanya lihat transaksinya sendiri
  // Admin bisa filter per kasir tertentu via ?kasirId=xxx
  // ?q= mencari berdasarkan nomor transaksi atau username kasir
  const searchFilter = q
    ? {
        OR: [
          { transactionNumber: { contains: q } },
          { user: { username: { contains: q } } },
        ],
      }
    : {};

  const baseFilter = isAdmin
    ? kasirId
      ? { userId: kasirId }
      : {}
    : { userId: session.userId };

  const validPayment = payment === "cash" || payment === "transfer" ? payment : undefined;
  const paymentFilter: Prisma.TransactionWhereInput = validPayment ? { paymentMethod: validPayment as any } : {};

  const dateFilter: Prisma.TransactionWhereInput = {};
  if (startDate || endDate) {
    dateFilter.createdAt = {
      ...(startDate ? { gte: new Date(startDate) } : {}),
      ...(endDate ? { lte: new Date(endDate + "T23:59:59") } : {}),
    };
  }

  const whereClause: Prisma.TransactionWhereInput = { ...baseFilter, ...searchFilter, ...paymentFilter, ...dateFilter };

      const [totalCount, totalRevenue, cashRevenue, transferRevenue, transactions, allKasirs] =
        await Promise.all([
          prisma.transaction.count({ where: whereClause }),
          isAdmin
            ? prisma.transaction.aggregate({
              _sum: { total: true },
              where: whereClause,
            })
            : Promise.resolve({ _sum: { total: 0 } }),
          prisma.transaction.aggregate({
            _sum: { total: true },
            where: { ...baseFilter, ...searchFilter, ...dateFilter, paymentMethod: "cash" },
          }),
          prisma.transaction.aggregate({
            _sum: { total: true },
            where: { ...baseFilter, ...searchFilter, ...dateFilter, paymentMethod: "transfer" },
          }),
          prisma.transaction.findMany({
            where: whereClause,
            orderBy,
            include: { user: { select: { username: true } } }, // <-- Tambah include user
            skip: (currentPage - 1) * perPage,
            take: perPage,
          }),
          isAdmin
            ? prisma.user.findMany({
              select: { id: true, username: true, role: true },
              orderBy: { username: "asc" },
            })
            : Promise.resolve([]),
        ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  const revenue = Number(totalRevenue?._sum?.total ?? 0);
  const cashSum = Number(cashRevenue?._sum?.total ?? 0);
  const transferSum = Number(transferRevenue?._sum?.total ?? 0);

  function buildQuery({
    page: pageNumber = currentPage,
    sort: sortValue = currentSort,
    kasirId: kid = kasirId,
    payment: payVal = payment,
    startDate: sd = startDate,
    endDate: ed = endDate,
  }: {
    page?: number;
    sort?: string;
    kasirId?: string;
    payment?: string;
    startDate?: string;
    endDate?: string;
  } = {}) {
    const p = new URLSearchParams();
    if (sortValue !== "newest") p.set("sort", sortValue);
    if (pageNumber > 1) p.set("page", String(pageNumber));
    if (kid) p.set("kasirId", kid);
    if (payVal) p.set("payment", payVal);
    if (sd) p.set("startDate", sd);
    if (ed) p.set("endDate", ed);
    const query = p.toString();
    return query ? `?${query}` : "";
  }

  const selectedKasirName = kasirId
    ? allKasirs.find((u) => u.id === kasirId)?.username
    : undefined;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <PageHeader
        title={t("title")}
        subtitle={
          isAdmin
            ? "Kelola dan lihat seluruh riwayat transaksi"
            : "Riwayat transaksi Anda"
        }
        icon={
          <Receipt className="w-7 h-7 text-[#182235]" />
        }
        action={
          isAdmin ? (
            <div className="flex items-center gap-3">
              <DateFilter startDate={startDate} endDate={endDate} />
              <div className="relative group">
                <button type="button" className="px-4 py-2 rounded-lg bg-primary-700 text-white text-sm hover:bg-primary-800 transition">Export</button>
                <div className="absolute right-0 mt-2 w-32 bg-white border border-neutral-100 shadow-xl rounded-xl overflow-hidden hidden group-hover:block z-20 animate-scale-in">
                  <a href={`/api/export/pdf${buildQuery()}`} className="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">PDF</a>
                  <a href={`/api/export/excel${buildQuery()}`} className="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">Excel</a>
                </div>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">{t("totalTransactions")}</p>
          <p className="text-2xl font-bold text-primary-800 mt-1">
            {totalCount}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">{t("totalRevenue")}</p>
          <p className="text-2xl font-bold text-primary-800 mt-1">
            {tc("currencyPrefix")} {revenue.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">{t("paymentMethodCash")}</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {tc("currencyPrefix")} {cashSum.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">{t("paymentMethodTransfer")}</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {tc("currencyPrefix")} {transferSum.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between flex-wrap gap-3">
          <div>
              <h2 className="font-semibold text-primary-800">
                {isAdmin && selectedKasirName
                  ? `${t("list")} — ${selectedKasirName}`
                  : isAdmin
                    ? t("list")
                    : t("listMy")}
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                {isAdmin
                  ? t("subtitleAdmin")
                  : t("subtitleKasir")}
              </p>

          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* FILTER KASIR, admin only */}
            {isAdmin && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500 whitespace-nowrap">
                  {t("cashier")}:
                </span>
                <KasirFilterSelect
                  allKasirs={allKasirs}
                  currentKasirId={kasirId}
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500 whitespace-nowrap">
                {t("payment")}:
              </span>
              <PaymentFilterSelect value={payment} />
            </div>

            <RiwayatSortSelect value={currentSort} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100 text-left text-neutral-500">
                <th className="px-5 py-3 font-medium">{t("tableNo")}</th>
                {isAdmin && (
                  <th className="px-5 py-3 font-medium">{t("tableCashier")}</th>
                )}
                <th className="px-5 py-3 font-medium">{t("tableTotal")}</th>
                <th className="px-5 py-3 font-medium">{t("tablePayment")}</th>
                <th className="px-5 py-3 font-medium">{t("tableDate")}</th>
                <th className="px-5 py-3 font-medium text-center">{t("tableAction")}</th>
              </tr>
            </thead>

            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="px-5 py-12 text-center text-neutral-400"
                  >
                    {t("empty")}
                  </td>
                </tr>
              ) : (
                transactions.map((tx, index) => {
                  const statusClass =
                    tx.status === "completed"
                      ? "text-green-600"
                      : tx.status === "cancelled"
                        ? "text-red-600"
                        : "text-secondary-600";
                  
                  const rowNumber = (currentPage - 1) * 15 + index + 1;

                  return (
                    <tr
                      key={tx.id}
                      className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50"
                    >
                      {/* NO */}
                      <td className="px-5 py-4 text-neutral-500 font-medium">
                        {rowNumber}
                      </td>

                      {/* NOMOR TRANSAKSI */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-primary-800">
                          {tx.transactionNumber}
                        </div>
                        <div className={`text-xs mt-1 capitalize ${statusClass}`}>
                          {tx.status === "completed"
                            ? t("status_completed")
                            : tx.status === "cancelled"
                              ? t("status_cancelled")
                              : t("status_returned")}
                        </div>
                      </td>

                      {/* KASIR, admin only */}
                      {isAdmin && (
                        <td className="px-5 py-4 text-neutral-600">
                          {tx.user?.username ?? "-"}
                        </td>
                      )}

                      {/* TOTAL */}
                      <td className="px-5 py-4">
                        <span className="font-semibold text-primary-800">
                          {tc("currencyPrefix")}{" "}
                          {Number(tx.total).toLocaleString("id-ID")}
                        </span>
                      </td>

                      {/* PEMBAYARAN */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-600">
                          {tx.paymentMethod === "cash" ? t("paymentMethodCash") : t("paymentMethodTransfer")}
                        </span>
                      </td>

                      {/* TANGGAL */}
                      <td className="px-5 py-4 text-neutral-500">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                        <div className="text-xs text-neutral-400 mt-0.5">
                          {new Date(tx.createdAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>

                      {/* AKSI */}
                      <td className="px-5 py-4">
                        <div className="flex justify-center">
                          <RiwayatRowActions
                            locale={locale}
                            transactionId={tx.id}
                            status={tx.status}
                            isAdmin={isAdmin}
                            createdAt={tx.createdAt}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-neutral-100 flex items-center justify-between">
            <p className="text-xs text-neutral-400">
              {t("page")} {currentPage} {t("of")} {totalPages}
            </p>

            <div className="flex items-center gap-2">
              {/* PREVIOUS */}
              {currentPage > 1 ? (
                <Link
                  href={buildQuery({ page: currentPage - 1 })}
                  className="px-3 py-1.5 rounded-lg border border-neutral-200 text-sm text-neutral-600 hover:bg-neutral-50"
                >
                  {t("prev")}
                </Link>
              ) : (
                <span className="px-3 py-1.5 rounded-lg border border-neutral-100 text-sm text-neutral-300">
                  {t("prev")}
                </span>
              )}

              {/* PAGE NUMBERS */}
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <Link
                    key={pageNumber}
                    href={buildQuery({ page: pageNumber })}
                    className={`min-w-8 h-8 px-2 rounded-lg flex items-center justify-center text-sm ${pageNumber === currentPage
                        ? "bg-primary-700 text-white"
                        : "border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                  >
                    {pageNumber}
                  </Link>
                )
              )}

              {/* NEXT */}
              {currentPage < totalPages ? (
                <Link
                  href={buildQuery({ page: currentPage + 1 })}
                  className="px-3 py-1.5 rounded-lg border border-neutral-200 text-sm text-neutral-600 hover:bg-neutral-50"
                >
                  {t("next")}
                </Link>
              ) : (
                <span className="px-3 py-1.5 rounded-lg border border-neutral-100 text-sm text-neutral-300">
                  {t("next")}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}