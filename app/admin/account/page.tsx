// app/admin/account/page.tsx
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import AccountSettingsForm from "./account-settings-form";

export default async function AdminAccountPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") redirect("/admin/login");

  return (
    <div className="p-6 max-w-md">
      <h1 className="text-2xl font-bold mb-1">Account Settings</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Change your login email or password. We'll verify it's really you first.
      </p>
      <AccountSettingsForm currentEmail={session.user.email ?? ""} />
    </div>
  );
}