import { requireAdminUser } from "@/lib/admin/require-admin";
import { loadAdminNavCounts } from "@/actions/admin-nav-counts";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata = { title: "Panel de administración" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminUser();
  const counts = await loadAdminNavCounts();

  return <AdminShell counts={counts}>{children}</AdminShell>;
}
