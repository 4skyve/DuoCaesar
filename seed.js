const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding initial data...");

  // Store Setting
  await prisma.storeSetting.create({
    data: {
      storeName: "Duo Caesar",
      storePhone: "+62 812-3456-7890",
      storeEmail: "duocaesar@gmail.com",
      storeAddress: "Jl. Tanimbar No. 22, Kota Malang, 62726",
      sloganEn: "Complete Snacks, Friendly Prices",
      defaultLanguage: "id",
      footerDescription: "Partner terpercaya untuk stok grosir snack dan kebutuhan warung Anda.",
      footerDescriptionEn: "Trusted partner for wholesale snack stock and your store needs.",
      rights: "Seluruh hak cipta dilindungi.",
      rightsEn: "All rights reserved.",
    },
  });

  // Navigation Items
  const defaults = [
    { id: "nav-1", label_id: "Beranda", label_en: "Home", href: "/", order: 1, isActive: true },
    { id: "nav-2", label_id: "Produk", label_en: "Products", href: "/katalog", order: 2, isActive: true },
    { id: "nav-3", label_id: "FAQ", label_en: "FAQ", href: "/faq", order: 3, isActive: true },
    { id: "nav-4", label_id: "Tentang Kami", label_en: "About Us", href: "/tentang-kami", order: 4, isActive: true },
    { id: "nav-5", label_id: "Kontak", label_en: "Contact", href: "/kontak", order: 5, isActive: true },
  ];

  for (const item of defaults) {
    await prisma.navigation_items.create({ data: item });
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
