import { redirect } from "next/navigation";
import Sidebar from "@/components/pos/Sidebar";
import Navbar from "@/components/pos/Navbar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageTransition from "./PageTransition";
import { ToastProvider } from "@/components/pos/ToastProvider";

export default async function PosLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const [{ locale }, session, setting, categoryCount, productCount, supplierCount] = await Promise.all([
    params,
    getSession(),
    prisma.storeSetting.findFirst({ select: { logoUrl: true } }),
    prisma.category.count(),
    prisma.product.count({ where: { status: "active" } }),
    prisma.supplier.count({ where: { isActive: true } }),
  ]);

  if (!session) redirect(`/${locale}/login`);

  return (
    <ToastProvider>
      <div className="flex">
        <Sidebar
          locale={locale}
          role={session.role}
          logoUrl={setting?.logoUrl}
          categoryCount={categoryCount}
          productCount={productCount}
          supplierCount={supplierCount}
        />
        <div className="flex-1 min-w-0">
          <Navbar locale={locale} session={session} />
          <main className="p-4 md:p-6">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
