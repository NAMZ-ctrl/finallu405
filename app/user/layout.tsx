// app/user/layout.tsx
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/user/profile");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {children}
    </div>
  );
}