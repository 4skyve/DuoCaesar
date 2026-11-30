-- Add the nullable FEFO-recommended batch reference for new transaction items.
-- Existing sales remain valid because this column is nullable.
ALTER TABLE `transaction_items`
  ADD COLUMN `suggestedBatchId` VARCHAR(191) NULL;

CREATE INDEX `transaction_items_suggestedBatchId_idx`
  ON `transaction_items` (`suggestedBatchId`);

ALTER TABLE `transaction_items`
  ADD CONSTRAINT `transaction_items_suggestedBatchId_fkey`
  FOREIGN KEY (`suggestedBatchId`) REFERENCES `stock_batches` (`id`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;
