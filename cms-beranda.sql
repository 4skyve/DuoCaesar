USE `dcs_db`;

ALTER TABLE `store_settings`
  ADD COLUMN `whyTitleId` TEXT NULL,
  ADD COLUMN `heroBadge1` TEXT NULL,
  ADD COLUMN `heroBadge1En` TEXT NULL,
  ADD COLUMN `heroBadge2` TEXT NULL,
  ADD COLUMN `heroBadge2En` TEXT NULL,
  ADD COLUMN `heroBadge3` TEXT NULL,
  ADD COLUMN `heroBadge3En` TEXT NULL,
  ADD COLUMN `aboutDesc` TEXT NULL,
  ADD COLUMN `aboutDescEn` TEXT NULL,
  ADD COLUMN `aboutCtaHref` TEXT NULL;

UPDATE `store_settings` AS s
JOIN (
  SELECT `id`
  FROM `store_settings`
  LIMIT 1
) AS sub ON s.`id` = sub.`id`
SET
  -- HERO
  `heroTitle` = 'Grosir Snack Lengkap Untuk Usaha & Kebutuhan Anda',
  `heroTitleEn` = 'Complete Wholesale Snacks for Your Store''s Needs',
  `heroSubtitle` = 'Pilihan snack terlengkap dari berbagai merek favorit dengan harga grosir terbaik dan stok selalu siap.',
  `heroSubtitleEn` = 'The most complete snack selection from various favorite brands with the best wholesale prices and always ready stock.',
  `heroBadge1` = 'Banyak Pilihan',
  `heroBadge1En` = 'Wide Selection',
  `heroBadge2` = 'Harga Grosir Terbaik',
  `heroBadge2En` = 'Best Wholesale Prices',
  `heroBadge3` = 'Stok Selalu Tersedia',
  `heroBadge3En` = 'Stock Always Available',
  `heroImage` = 'https://images.unsplash.com/photo-1620766958102-af71b50639cf?q=80&w=1170&auto=format&fit=crop',

  -- ABOUT
  `aboutBadge` = 'TENTANG KAMI',
  `aboutBadgeEn` = 'ABOUT US',
  `aboutTitle` = 'Partner Terbaik Untuk Kebutuhan Snack Anda',
  `aboutTitleEn` = 'Best Partner For Your Snack Needs',
  `aboutDesc` = 'SnackGrosir hadir untuk menyediakan berbagai pilihan snack berkualitas dari merek terkenal dengan harga grosir yang terjangkau. Kami melayani toko, reseller, dan kebutuhan acara dengan pelayanan cepat dan ramah.',
  `aboutDescEn` = 'SnackGrosir is here to provide various quality snack choices from renowned brands at affordable wholesale prices. We serve stores, resellers, and event needs with fast and friendly service.',
  `aboutCta` = 'Selengkapnya Tentang Kami',
  `aboutCtaEn` = 'Learn More About Us',
  `aboutCtaHref` = '/en/tentang-kami',
  `aboutImage` = 'https://images.unsplash.com/photo-1554702309-b733f9d3a552?q=80&w=1065&auto=format&fit=crop',

  -- WHY CHOOSE US
  `whyTitleId` = 'Kenapa Memilih Kami?',
  `whyUsItems` = '[
    {
      "order": 1,
      "icon": "Package",
      "titleId": "Produk Lengkap",
      "titleEn": "Complete Products",
      "descId": "Ribuan pilihan snack dari berbagai merek favorit.",
      "descEn": "Thousands of snack choices from various favorite brands."
    },
    {
      "order": 2,
      "icon": "Tag",
      "titleId": "Harga Grosir Terbaik",
      "titleEn": "Best Wholesale Price",
      "descId": "Harga kompetitif khusus untuk pembelian grosir.",
      "descEn": "Competitive prices specifically for wholesale purchases."
    },
    {
      "order": 3,
      "icon": "Box",
      "titleId": "Stok Terjamin",
      "titleEn": "Guaranteed Stock",
      "descId": "Stok selalu update dan siap memenuhi kebutuhan Anda.",
      "descEn": "Stock is always updated and ready to meet your needs."
    },
    {
      "order": 4,
      "icon": "Zap",
      "titleId": "Pelayanan Cepat",
      "titleEn": "Fast Service",
      "descId": "Proses pelayanan cepat dan langsung dilayani.",
      "descEn": "Fast and direct service process."
    },
    {
      "order": 5,
      "icon": "Smile",
      "titleId": "Pelayanan Ramah",
      "titleEn": "Friendly Service",
      "descId": "Kami siap membantu Anda kapan saja.",
      "descEn": "We''re ready to help you anytime."
    }
  ]';
