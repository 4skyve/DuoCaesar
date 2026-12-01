import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // Seed 2 missing footer navigation items
  await prisma.footerNavigationItem.createMany({
    data: [
      { id: "nav-4", label_id: "Tentang Kami", label_en: "About Us", href: "/tentang-kami", order: 4, isActive: true },
      { id: "nav-5", label_id: "Kontak", label_en: "Contact", href: "/kontak", order: 5, isActive: true },
    ],
    skipDuplicates: true,
  });

  console.log("Footer navigation items seeded.");
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
