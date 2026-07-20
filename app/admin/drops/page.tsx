import { Metadata } from "next";
import NewDropForm from "./announcement-form";
import { requireAdmin } from "@/libs/auth-guard";

export const metadata: Metadata = {
  title: "drops email"
}

export default async function AdminDropsPage() {
  await requireAdmin();
  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-semibold mb-6">Announce New Drop</h1>
      <NewDropForm />
    </div>
  );
}