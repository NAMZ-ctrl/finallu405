// app/admin/account/account-settings-form.tsx
"use client";

import { useState, useTransition } from "react";
import {
  requestAdminAccountChange,
  confirmAdminAccountChange,
} from "@/actions/admin-account.action";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader, Eye, EyeOff } from "lucide-react";

export default function AccountSettingsForm({
  currentEmail,
}: {
  currentEmail: string;
}) {
  const [step, setStep] = useState<"form" | "otp">("form");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleRequestChange = () => {
    if (!newEmail && !newPassword) {
      toast.error("Enter a new email and/or password");
      return;
    }

    startTransition(async () => {
      const res = await requestAdminAccountChange({
        newEmail: newEmail || undefined,
        newPassword: newPassword || undefined,
      });

      if (res.success) {
        toast.success(res.message);
        setNewEmail(""); // ← clear here
        setNewPassword(""); // ← clear here
        setStep("otp");
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleConfirm = () => {
    if (!otp) {
      toast.error("Enter the verification code");
      return;
    }

    startTransition(async () => {
      const res = await confirmAdminAccountChange(otp);
      if (res.success) {
        toast.success(res.message);
        setStep("form");
        setNewEmail("");
        setNewPassword("");
        setOtp("");
      } else {
        toast.error(res.message);
      }
    });
  };

  if (step === "otp") {
    return (
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <label className="text-sm font-medium">Verification code</label>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
            maxLength={6}
            className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-center tracking-[0.3em] font-semibold outline-none focus:border-foreground"
          />
        </div>

        <Button onClick={handleConfirm} disabled={isPending}>
          {isPending ? (
            <Loader className="size-4 animate-spin" />
          ) : (
            "Confirm change"
          )}
        </Button>

        <button
          type="button"
          onClick={() => setStep("form")}
          className="text-xs text-muted-foreground hover:text-foreground text-center"
        >
          Cancel and start over
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <label className="text-sm font-medium">Current email</label>
        <input
          disabled
          value={currentEmail}
          className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-muted-foreground"
        />
      </div>

      <div className="grid gap-1.5">
        <label className="text-sm font-medium">New email (optional)</label>
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="new@email.com"
          autoComplete="off"
          className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-foreground transition-colors"
        />
      </div>

      <div className="grid gap-1.5">
        <label className="text-sm font-medium">New password (optional)</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
            className="w-full rounded-lg border border-border bg-background px-4 py-2.5 pr-11 text-sm outline-none focus:border-foreground transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </div>

      <Button onClick={handleRequestChange} disabled={isPending}>
        {isPending ? (
          <Loader className="size-4 animate-spin" />
        ) : (
          "Send verification code"
        )}
      </Button>
    </div>
  );
}
