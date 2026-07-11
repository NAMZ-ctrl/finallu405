import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminTopbar from "@/components/admin/admin-topbar";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    redirect("/sign-in");
  }

  const initial = session.user.name?.charAt(0).toUpperCase() ?? "A";

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar adminInitial={initial} />
        <main className="flex-1 p-6 overflow-y-auto min-w-0">{children}</main>
      </div>
    </div>
  );
}