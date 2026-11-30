"use client";

import { useState, useTransition } from "react";
import { deleteTransaction, refundTransaction } from "@/actions/transaction";
import ReceiptModal from "@/components/pos/ReceiptModal";
import { useToast } from "@/components/pos/ToastProvider";

export default function RiwayatRowActions({
  locale,
  transactionId,
  status,
  isAdmin = false,
  createdAt,
}: {
  locale: string;
  transactionId: string;
  status: string;
  isAdmin?: boolean;
  createdAt: Date;
}) {
  const [showDetail, setShowDetail] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  // Cek 7 hari
  const diffDays = (new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 3600 * 24);
  const canRefund = isAdmin && status === "completed" && diffDays <= 7;

  return (
    <>
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => setShowDetail(true)} className="text-neutral-500 hover:text-primary-700 transition" title="Detail"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg></button>
        <button type="button" onClick={() => setShowPrint(true)} className="text-neutral-500 hover:text-primary-700 transition" title="Print"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg></button>
        {canRefund && <RefundButton locale={locale} transactionId={transactionId} />}
      </div>

      {showDetail && <ReceiptModal transactionId={transactionId} onClose={() => setShowDetail(false)} showOnlyItems />}
      {showPrint && <ReceiptModal transactionId={transactionId} onClose={() => setShowPrint(false)} />}
    </>
  );
}

function RefundButton({ locale, transactionId }: { locale: string; transactionId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  function handleRefund() {
    startTransition(async () => {
      try {
        await refundTransaction(locale, transactionId);
        setConfirm(false);
        toast.success("Transaksi berhasil diretur.");
      } catch { toast.error("Gagal meretur transaksi."); }
    });
  }

  if (!confirm) return <button onClick={() => setConfirm(true)} className="text-neutral-500 hover:text-orange-500"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>;
  return <div className="flex gap-2 text-xs"><button onClick={handleRefund} className="text-orange-600 font-medium">Retur?</button><button onClick={() => setConfirm(false)} className="text-neutral-400">Batal</button></div>;
}
