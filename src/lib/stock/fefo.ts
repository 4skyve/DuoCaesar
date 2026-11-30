export type FefoBatch = {
  id: string;
  qty: number;
  expiredDate: Date | null;
  createdAt: Date;
};

export type BatchAllocation = {
  batchId: string;
  qty: number;
};

export function isBatchExpired(batch: Pick<FefoBatch, "expiredDate">, now = new Date()) {
  return batch.expiredDate !== null && batch.expiredDate.getTime() <= now.getTime();
}

export function getFefoBatches(
  batches: FefoBatch[],
  now = new Date()
): FefoBatch[] {
  return batches
    .filter((batch) => batch.qty > 0 && !isBatchExpired(batch, now))
    .sort((a, b) => {
      if (a.expiredDate === null && b.expiredDate !== null) return 1;
      if (a.expiredDate !== null && b.expiredDate === null) return -1;
      if (a.expiredDate && b.expiredDate) {
        const expiryOrder = a.expiredDate.getTime() - b.expiredDate.getTime();
        if (expiryOrder !== 0) return expiryOrder;
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
}

export function allocateFefo(
  batches: FefoBatch[],
  requestedQty: number,
  now = new Date()
): BatchAllocation[] {
  if (!Number.isInteger(requestedQty) || requestedQty <= 0) {
    throw new Error("INVALID_QUANTITY");
  }

  const available = getFefoBatches(batches, now);
  const totalAvailable = available.reduce((sum, batch) => sum + batch.qty, 0);
  if (totalAvailable < requestedQty) throw new Error("OUT_OF_STOCK");

  let remaining = requestedQty;
  return available.flatMap((batch) => {
    if (remaining <= 0) return [];
    const qty = Math.min(batch.qty, remaining);
    remaining -= qty;
    return [{ batchId: batch.id, qty }];
  });
}
