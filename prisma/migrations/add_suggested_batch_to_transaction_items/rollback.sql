-- Rollback for add_suggested_batch_to_transaction_items/migration.sql
ALTER TABLE `transaction_items`
  DROP FOREIGN KEY `transaction_items_suggestedBatchId_fkey`;

DROP INDEX `transaction_items_suggestedBatchId_idx`
  ON `transaction_items`;

ALTER TABLE `transaction_items`
  DROP COLUMN `suggestedBatchId`;
