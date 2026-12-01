USE `dcs_db`;

UPDATE `store_settings` AS s
JOIN (
  SELECT `id`
  FROM `store_settings`
  LIMIT 1
) AS sub ON s.`id` = sub.`id`
SET
  `aboutTitle` = 'Tentang Duo Caesar',
  `aboutTitleEn` = 'About Duo Caesar',

  `heroDesc` = 'Mitra terpercaya Anda untuk kebutuhan grosir makanan ringan premium dan kebutuhan bisnis.',
  `heroDescEn` = 'Your trusted partner for premium wholesale snacks and business needs.',

  `profileTitle` = 'Distributor Snack Terpercaya untuk Bisnis Anda',
  `profileTitleEn` = 'Trusted Snack Distributor for Your Business',

  `profileDescription` = 'Duo Caesar bukan sekadar pemasok, kami adalah mitra pertumbuhan Anda. Kami hadir sebagai toko snack grosir yang menyediakan beragam produk makanan ringan untuk memenuhi kebutuhan usaha dengan mudah dan efisien.\n\nKami berkomitmen memberikan proses pemesanan dan distribusi yang praktis, transparan, serta dapat diandalkan untuk mendukung perkembangan bisnis pelanggan.',
  `profileDescriptionEn` = 'Duo Caesar is more than just a supplier; we are your growth partner. We are a wholesale snack store providing a wide range of snack products to fulfill business needs easily and efficiently.\n\nWe are committed to providing a practical, transparent, and reliable ordering and distribution process to support our customers'' business growth.',

  `profileImage` = 'https://images.unsplash.com/photo-1597757288540-e00dda4014db?q=80&w=1979&auto=format&fit=crop',

  `galleryTitle` = 'Di Balik Layar',
  `galleryTitleEn` = 'Behind the Scenes',

  `misiTitle` = 'Misi Kami',
  `misiTitleEn` = 'Our Mission',

  `misiDesc` = 'Misi kami adalah mendukung pertumbuhan usaha toko ritel, reseller, dan berbagai kebutuhan bisnis lainnya dengan menyediakan pasokan merek-merek terpercaya secara konsisten. Kami berupaya menjembatani produsen berkualitas dengan pasar yang membutuhkan melalui sistem distribusi yang efisien.',
  `misiDescEn` = 'Our mission is to support the growth of retail stores, resellers, and other business needs by consistently providing products from trusted brands. We strive to connect quality producers with markets through an efficient distribution system.',

  `valueTitle` = 'Nilai Inti',
  `valueTitleEn` = 'Core Values',

  `valueItems` = 'Keandalan, Kualitas Terpercaya, Transparansi',
  `valueItemsEn` = 'Reliability, Trusted Quality, Transparency';
