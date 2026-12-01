USE `dcs_db`;

INSERT INTO `faq_categories` (`id`, `name`, `nameEn`, `order`, `isActive`, `createdAt`, `updatedAt`)
VALUES
  ('faucat_general', 'Kenali Duo Caesar Lebih Dekat', 'Get to Know Duo Caesar Better', 1, TRUE, NOW(), NOW()),
  ('faucat_product', 'Pertanyaan Seputar Produk & Layanan', 'Questions About Products & Services', 2, TRUE, NOW(), NOW());

INSERT INTO `faqs` (`id`, `categoryId`, `question`, `questionEn`, `answer`, `answerEn`, `order`, `isActive`, `createdAt`, `updatedAt`)
VALUES
  ('faq_q1', 'faucat_general', 'Kapan jam operasional toko?', 'What are the store operating hours?',
   'Toko kami melayani kebutuhan pelanggan pada jam operasional yang telah ditentukan. Untuk memastikan ketersediaan layanan, silakan menuju ke halaman kontak.',
   'Our store serves customers during designated operating hours. To ensure service availability, please visit the contact page.',
   1, TRUE, NOW(), NOW()),
  ('faq_q2', 'faucat_general', 'Apakah ada minimum belanja?', 'Is there a minimum purchase?',
   'Tidak ada minimal belanja di toko offline kami, silahkan belanja sesuai dengan kebutuhan anda dan akan kami layani dengan baik.',
   'There is no minimum purchase at our offline store, please shop according to your needs and we will serve you well.',
   2, TRUE, NOW(), NOW()),
  ('faq_q3', 'faucat_general', 'Apakah ada produk lain selain makanan dan minuman?', 'Are there products other than food and beverages?',
   'Untuk saat ini, toko kami baru menyediakan produk makanan dan minuman. Semoga di kedepannya toko kami juga menyediakan barang-barang kebutuhan yang lainnya.',
   'For now, our store only provides food and beverage products. Hopefully in the future our store will also provide other necessities.',
   3, TRUE, NOW(), NOW()),
  ('faq_q4', 'faucat_general', 'Bagaimana cara mengecek ketersediaan stok?', 'How to check stock availability?',
   'Pelanggan dapat melihat ketersediaan stok melalui halaman produk, atau menanyakan langsung melalui WhatsApp.',
   'Customers can view stock availability through the product page, or inquire directly via WhatsApp.',
   4, TRUE, NOW(), NOW()),
  ('faq_q5', 'faucat_product', 'Bagaimana cara melakukan pembelian?', 'How to make a purchase?',
   'Pelanggan dapat mengunjungi langsung toko offline kami di alamat yang tertera, atau memesan melalui WhatsApp apabila alamat memungkinkan.',
   'Customers can visit our offline store directly at the listed address, or order via WhatsApp if the address allows.',
   5, TRUE, NOW(), NOW()),
  ('faq_q6', 'faucat_product', 'Bagaimana proses pemesanan via WhatsApp?', 'What is the ordering process via WhatsApp?',
   'Hubungi nomor WhatsApp kami dan informasikan produk serta jumlah yang ingin dipesan. Tim kami akan membantu memproses pesanan dan memberikan informasi selanjutnya.',
   'Contact our WhatsApp number and inform the product and quantity you want to order. Our team will help process the order and provide further information.',
   6, TRUE, NOW(), NOW()),
  ('faq_q7', 'faucat_product', 'Apakah semua orang dapat memesan via WhatsApp?', 'Can everyone order via WhatsApp?',
   'Tidak, pemesanan melalui WhatsApp hanya dapat dilakukan apabila alamat pemesan <5km',
   'No, ordering via WhatsApp can only be done if the orderer''s address is <5km',
   7, TRUE, NOW(), NOW()),
  ('faq_q8', 'faucat_product', 'Bagaimana dengan sistem pengiriman?', 'What about the delivery system?',
   'Pengiriman akan dilakukan langsung oleh pemilik toko, sehingga proses pengantaran dapat dijamin keamanannya.',
   'Delivery will be done directly by the store owner, so the delivery process can be guaranteed safe.',
   8, FALSE, NOW(), NOW());
