import Sidebar from "@/components/admin/Sidebar";
import { requireAdmin } from "@/lib/server/auth";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  return (
    <div className="lg:flex">
      <Sidebar email={admin.email} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
