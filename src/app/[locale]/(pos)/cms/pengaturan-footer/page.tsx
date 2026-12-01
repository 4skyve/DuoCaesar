import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PengaturanFooterClient from "./PengaturanFooterClient";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(`/${locale}/login`);
  if (session.role !== "admin") redirect(`/${locale}/dashboard`);
  return <div className="p-4 md:p-6"><div className="max-w-6xl mx-auto"><PengaturanFooterClient /></div></div>;
}
