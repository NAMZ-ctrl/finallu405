import { auth } from "@/auth";
import { GetUserById } from "@/actions/user.action";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const session = await auth();
  const user = await GetUserById(session!.user!.id as string);

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold mb-1">Profile</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Manage your account details.
      </p>
      <ProfileForm user={user} />
    </div>
  );
}