import { getSuppliers } from "@/actions/supplier";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import SupplierManager from "./SupplierManager";

export default async function SupplierPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(`/${locale}/login`);
  return <SupplierManager suppliers={await getSuppliers()} isAdmin={session.role === "admin"} />;
}
