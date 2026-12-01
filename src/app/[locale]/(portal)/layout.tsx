import PortalNavbar from "@/components/portal/Navbar";
import PortalFooter from "@/components/portal/Footer";
import { prisma } from "@/lib/prisma";

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  
  const settings = await prisma.storeSetting.findFirst();
  const navItems = await prisma.navigation_items.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <PortalNavbar locale={locale} settings={settings} navItems={navItems} />
      <main className="flex-1">{children}</main>
      <PortalFooter locale={locale} />
    </div>
  );
}
