-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: duocaesar-giskagrisel-4201.l.aivencloud.com    Database: defaultdb
-- ------------------------------------------------------
-- Server version	8.4.11

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `imageUrl` longtext COLLATE utf8mb4_unicode_ci,
  `order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES ('cmv7hl3k50005ssngdaa1colg','oreo','2026-10-14 02:24:23.592','2026-10-14 02:24:23.592',NULL,0);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `navigation_items`
--

DROP TABLE IF EXISTS `navigation_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `navigation_items` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `href` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `navigation_items`
--

LOCK TABLES `navigation_items` WRITE;
/*!40000 ALTER TABLE `navigation_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `navigation_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `orderId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `productId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `qty` int NOT NULL,
  `price` int NOT NULL,
  `subtotal` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_orderId_idx` (`orderId`),
  KEY `order_items_productId_fkey` (`productId`),
  CONSTRAINT `order_items_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `order_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customerName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `whatsapp` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `paymentMethod` enum('cash','transfer','qris','cod') COLLATE utf8mb4_unicode_ci NOT NULL,
  `paymentProofUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','processing','completed','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `rejectReason` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `orders_status_idx` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `categoryId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unit` enum('pack','box','renceng','pcs') COLLATE utf8mb4_unicode_ci NOT NULL,
  `barcode` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` int NOT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `imageUrl` text COLLATE utf8mb4_unicode_ci,
  `description` text COLLATE utf8mb4_unicode_ci,
  `expiredDate` datetime(3) DEFAULT NULL,
  `status` enum('active','inactive') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_barcode_key` (`barcode`),
  KEY `products_categoryId_idx` (`categoryId`),
  KEY `products_status_idx` (`status`),
  CONSTRAINT `products_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES ('cmv7hlxjx0007ssngiytb5yu4','cmv7hl3k50005ssngdaa1colg','oreo coklat ','box',NULL,22000,17,'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ78Jwq1dEiSRz7syuN7YNZsXPRwKqgx6hbeQoTNv8Vmw&s=10',NULL,'2027-06-11 00:00:00.000','active','2026-10-14 02:25:02.455','2026-10-14 06:40:35.712');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_movements`
--

DROP TABLE IF EXISTS `stock_movements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_movements` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `productId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdBy` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `qty` int NOT NULL,
  `type` enum('manual','transaction','return','cancellation','adjustment') COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `stock_movements_productId_idx` (`productId`),
  KEY `stock_movements_createdBy_fkey` (`createdBy`),
  CONSTRAINT `stock_movements_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `stock_movements_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES ('cmv7qql3z000813v2lxzy3u8f','cmv7hlxjx0007ssngiytb5yu4','cmv7grs150000t9ytqk7t0m02',-1,'transaction','Transaksi POS TRX-20261014064035-794','2026-10-14 06:40:36.190');
/*!40000 ALTER TABLE `stock_movements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_settings`
--

DROP TABLE IF EXISTS `store_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_settings` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `storeName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `storeAddress` text COLLATE utf8mb4_unicode_ci,
  `storePhone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logoUrl` longtext COLLATE utf8mb4_unicode_ci,
  `receiptHeader` text COLLATE utf8mb4_unicode_ci,
  `lowStockThreshold` int NOT NULL DEFAULT '5',
  `nearExpiredDays` int NOT NULL DEFAULT '7',
  `receiptPaperSize` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '58mm',
  `theme` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'light',
  `bankName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bankAccountNumber` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bankAccountHolder` text COLLATE utf8mb4_unicode_ci,
  `qrisImageUrl` longtext COLLATE utf8mb4_unicode_ci,
  `codEnabled` tinyint(1) NOT NULL DEFAULT '1',
  `defaultLanguage` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'id',
  `catalogDescription` text COLLATE utf8mb4_unicode_ci,
  `aboutDescription` text COLLATE utf8mb4_unicode_ci,
  `aboutImage` longtext COLLATE utf8mb4_unicode_ci,
  `aboutTitle` text COLLATE utf8mb4_unicode_ci,
  `ctaSubtitle` text COLLATE utf8mb4_unicode_ci,
  `ctaTitle` text COLLATE utf8mb4_unicode_ci,
  `ctaWhatsApp` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `facebookUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `faviconUrl` longtext COLLATE utf8mb4_unicode_ci,
  `footerDescription` text COLLATE utf8mb4_unicode_ci,
  `heroImage` longtext COLLATE utf8mb4_unicode_ci,
  `heroSubtitle` text COLLATE utf8mb4_unicode_ci,
  `heroTitle` text COLLATE utf8mb4_unicode_ci,
  `instagramUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `storeEmail` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tiktokUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_settings`
--

LOCK TABLES `store_settings` WRITE;
/*!40000 ALTER TABLE `store_settings` DISABLE KEYS */;
INSERT INTO `store_settings` VALUES ('singleton','DCS Commerce','Jl Tanimbar No.22, Malang\n','081234567890','','\"Terimakasih telah berbelanja\"',5,7,'58mm','light',NULL,NULL,NULL,NULL,1,'id','',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `store_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transaction_items`
--

DROP TABLE IF EXISTS `transaction_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transaction_items` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transactionId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `productId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `qty` int NOT NULL,
  `price` int NOT NULL,
  `subtotal` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `transaction_items_transactionId_idx` (`transactionId`),
  KEY `transaction_items_productId_fkey` (`productId`),
  CONSTRAINT `transaction_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `transaction_items_transactionId_fkey` FOREIGN KEY (`transactionId`) REFERENCES `transactions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transaction_items`
--

LOCK TABLES `transaction_items` WRITE;
/*!40000 ALTER TABLE `transaction_items` DISABLE KEYS */;
INSERT INTO `transaction_items` VALUES ('cmv7qqlj7000b13v2z9dnl66j','cmv7qqlj6000913v2coyut0g0','cmv7hlxjx0007ssngiytb5yu4',1,22000,22000);
/*!40000 ALTER TABLE `transaction_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transactionNumber` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orderId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source` enum('pos','portal') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pos',
  `total` int NOT NULL,
  `paymentMethod` enum('cash','transfer','qris','cod') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('completed','cancelled','returned') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'completed',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `transactions_transactionNumber_key` (`transactionNumber`),
  UNIQUE KEY `transactions_orderId_key` (`orderId`),
  KEY `transactions_userId_fkey` (`userId`),
  CONSTRAINT `transactions_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `transactions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES ('cmv7qqlj6000913v2coyut0g0','TRX-20261014064035-794','cmv7grs150000t9ytqk7t0m02',NULL,'pos',22000,'transfer','completed','2026-10-14 06:40:36.739','2026-10-14 06:40:36.739');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `passwordHash` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','kasir') COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `avatarUrl` longtext COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_username_key` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('cmv7grs150000t9ytqk7t0m02','giska griselda','$2a$10$rSmFG8VivJiyN08vh5ljm.utapLSfonkdLN0pGrdyZi1ylCUn.gQ6','admin',1,'2026-10-14 02:01:35.657','2026-10-14 07:06:42.495','data:image/webp;base64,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'),('cmv7qs7yb000c13v2bbqnsbk5','ignacya selda','$2a$10$l5ugi1zKXBnjZPQxsdXqMOY3/mTUZl8b49Kx28I3FJFqv38d58TCW','kasir',1,'2026-10-14 06:41:52.451','2026-10-14 06:41:52.451',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-21 22:08:42
