import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin studio", template: "%s · Aurelia Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin("/admin");
  const user = session.user as typeof session.user & { image?: string | null };

  return (
    <AdminShell user={{ name: user.name, email: user.email, image: user.image ?? null }}>
      {children}
    </AdminShell>
  );
}
