import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash("admin123", 10);
  const kasirPass = await bcrypt.hash("kasir123", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: { username: "admin", passwordHash: adminPass, role: "admin" },
  });
  await prisma.user.upsert({
    where: { username: "kasir1" },
    update: {},
    create: { username: "kasir1", passwordHash: kasirPass, role: "kasir" },
  });

  const snack = await prisma.category.upsert({
    where: { id: "cat-snack" },
    update: {},
    create: { id: "cat-snack", name: "Snack" },
  });
  const drink = await prisma.category.upsert({
    where: { id: "cat-drink" },
    update: {},
    create: { id: "cat-drink", name: "Minuman" },
  });

  // Kategori baru + produk terkait
  const nabati = await prisma.category.upsert({
    where: { id: "cat-nabati" },
    update: {},
    create: { id: "cat-nabati", name: "Nabati" },
  });
  const lemonilo = await prisma.category.upsert({
    where: { id: "cat-lemonilo" },
    update: {},
    create: { id: "cat-lemonilo", name: "Lemonilo" },
  });
  const tango = await prisma.category.upsert({
    where: { id: "cat-tango" },
    update: {},
    create: { id: "cat-tango", name: "Tango" },
  });
  const chitato = await prisma.category.upsert({
    where: { id: "cat-chitato" },
    update: {},
    create: { id: "cat-chitato", name: "Chitato" },
  });
  const chocolatos = await prisma.category.upsert({
    where: { id: "cat-chocolatos" },
    update: {},
    create: { id: "cat-chocolatos", name: "Chocolatos" },
  });

  type NewProduct = {
    categoryId: string;
    name: string;
    unit: "pack" | "box" | "renceng" | "pcs";
    price: number;
    stock: number;
  };

  const products: NewProduct[] = [
    // Snack (lama)
    { categoryId: snack.id, name: "Oreo Pack", unit: "pack", price: 12000, stock: 50 },
    { categoryId: snack.id, name: "Oreo Box", unit: "box", price: 85000, stock: 15 },
    { categoryId: snack.id, name: "Chitato Renceng", unit: "renceng", price: 45000, stock: 20 },
    { categoryId: snack.id, name: "Chitato Pcs", unit: "pcs", price: 9000, stock: 60 },
    // Minuman (lama)
    { categoryId: drink.id, name: "Teh Botol Box", unit: "box", price: 55000, stock: 25 },

    // Nabati
    { categoryId: nabati.id, name: "Nabati Rich Tea Pack", unit: "pack", price: 10000, stock: 40 },
    { categoryId: nabati.id, name: "Nabati Cal Lite Pack", unit: "pack", price: 8000, stock: 35 },
    { categoryId: nabati.id, name: "Nabati Bean Dip Pack", unit: "pack", price: 8500, stock: 30 },
    { categoryId: nabati.id, name: "Nabati Riz Pack", unit: "pack", price: 7500, stock: 28 },
    { categoryId: nabati.id, name: "Nabati Marie Pack", unit: "pack", price: 6500, stock: 32 },
    { categoryId: nabati.id, name: "Nabati Feast Pack", unit: "pack", price: 9000, stock: 22 },
    { categoryId: nabati.id, name: "Nabati Cassava Wafer", unit: "pack", price: 5500, stock: 18 },

    // Lemonilo (mie instan sehat)
    { categoryId: lemonilo.id, name: "Lemonilo Ayam Bawang", unit: "pcs", price: 4500, stock: 50 },
    { categoryId: lemonilo.id, name: "Lemonilo Kari Ayam", unit: "pcs", price: 4500, stock: 45 },
    { categoryId: lemonilo.id, name: "Lemonilo Miso Ramen", unit: "pcs", price: 5000, stock: 40 },
    { categoryId: lemonilo.id, name: "Lemonilo Vegetarian", unit: "pcs", price: 4800, stock: 30 },
    { categoryId: lemonilo.id, name: "Lemonilo Ayam Geprek", unit: "pcs", price: 4500, stock: 38 },

    // Tango (wafer)
    { categoryId: tango.id, name: "Tango Wafer Vanilla", unit: "pcs", price: 6000, stock: 45 },
    { categoryId: tango.id, name: "Tango Wafer Chocolate", unit: "pcs", price: 6000, stock: 40 },
    { categoryId: tango.id, name: "Tango Wafer Strawberry", unit: "pcs", price: 6000, stock: 35 },
    { categoryId: tango.id, name: "Tango Wafer Milk Tea", unit: "pcs", price: 6000, stock: 28 },
    { categoryId: tango.id, name: "Tango Wafer Blueberry", unit: "pcs", price: 6500, stock: 20 },

    // Chitato (kentang chips)
    { categoryId: chitato.id, name: "Chitato Sapi Panggang Renceng", unit: "renceng", price: 30000, stock: 15 },
    { categoryId: chitato.id, name: "Chitato Sapi Panggang Pcs", unit: "pcs", price: 10000, stock: 50 },
    { categoryId: chitato.id, name: "Chitato Rumput Laut Pcs", unit: "pcs", price: 10000, stock: 45 },
    { categoryId: chitato.id, name: "Chitato Balado Pcs", unit: "pcs", price: 10000, stock: 40 },
    { categoryId: chitato.id, name: "Chitato Jagung Bakar Pcs", unit: "pcs", price: 10000, stock: 35 },
    { categoryId: chitato.id, name: "Chitato Lite Renceng", unit: "renceng", price: 25000, stock: 12 },

    // Chocolatos (wafer stick)
    { categoryId: chocolatos.id, name: "Chocolatos Original Pack", unit: "pack", price: 7000, stock: 40 },
    { categoryId: chocolatos.id, name: "Chocolatos Mint Pack", unit: "pack", price: 7000, stock: 30 },
    { categoryId: chocolatos.id, name: "Chocolatos Green Tea Pack", unit: "pack", price: 7500, stock: 25 },
    { categoryId: chocolatos.id, name: "Chocolatos Hazelnut Pack", unit: "pack", price: 7500, stock: 22 },
    { categoryId: chocolatos.id, name: "Chocolatos Renceng", unit: "renceng", price: 35000, stock: 14 },
  ];

  // Idempotent: cek nama + kategori sebelum insert
  for (const p of products) {
    const exists = await prisma.product.findFirst({
      where: { name: p.name, categoryId: p.categoryId },
      select: { id: true },
    });
    if (!exists) {
      await prisma.product.create({ data: p });
    }
  }

  await prisma.storeSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      storeName: "DCS Snacks Wholesale",
      storeAddress: "Jl. Industri Snack No.42, Surabaya",
      storePhone: "0812-3456-7890",
      lowStockThreshold: 5,
      nearExpiredDays: 7,
      receiptPaperSize: "58mm",
    },
  });

  console.log("Seed selesai. Login: admin/admin123 atau kasir1/kasir123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
