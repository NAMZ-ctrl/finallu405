// app/user/profile/profile-form.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { startTransition, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { User } from "@/prisma/app/generated/prisma/client";
import { updateUserProfile } from "@/actions/user.action";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Invalid email address"),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfileForm({ user }: { user: User }) {
  const [isPending, startFormTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, email: user.email },
  });

  const onSubmit = (data: ProfileValues) => {
    startFormTransition(async () => {
      const res = await updateUserProfile(data);
      if (!res.success) {
        toast.error(res.message ?? "Failed to update profile");
        return;
      }
      toast.success("Profile updated successfully");
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <div className="grid gap-1.5">
        <label className="text-sm font-medium">Name</label>
        <input
          {...register("name")}
          className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-foreground transition-colors"
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <div className="grid gap-1.5">
        <label className="text-sm font-medium">Email</label>
        <input
          {...register("email")}
          className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-foreground transition-colors"
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <Button type="submit" disabled={isPending} className="mt-2 w-fit">
        {isPending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}