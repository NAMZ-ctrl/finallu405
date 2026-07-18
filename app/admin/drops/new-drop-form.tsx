"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewDropSchema, NewDropInput } from "@/libs/validators";
import { triggerNewDropEmail } from "@/actions/email.action";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader } from "lucide-react";
import { toast } from "sonner";
 
export default function NewDropForm() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<NewDropInput>({
    resolver: zodResolver(NewDropSchema),
    defaultValues: {
      dropName: "",
      dropDescription: "",
      imageUrl: "",
      shopUrl: "",
    },
  });

  // Zod + react-hook-form validation runs here — only opens the
  // confirm dialog once every field passes
  const onValid = () => {
    setShowConfirm(true);
  };

  const handleConfirmSend = () => {
    setShowConfirm(false);
    const values = form.getValues();

    startTransition(async () => {
      const res = await triggerNewDropEmail(values);
      if (res.success) {
        toast.success(res.message ?? "Announcement sent");
        form.reset();
      } else {
        toast.error(res.message ?? "Failed to send");
      }
    });
  };

  return (
    <>
      <form onSubmit={form.handleSubmit(onValid)} className="grid gap-4">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Drop name</label>
          <input
            {...form.register("dropName")}
            placeholder="The Reset Collection"
            className="border rounded-lg px-3 py-2 text-sm"
          />
          {form.formState.errors.dropName && (
            <p className="text-xs text-destructive">{form.formState.errors.dropName.message}</p>
          )}
        </div>

        <div className="grid gap-1">
          <label className="text-sm font-medium">Description</label>
          <textarea
            {...form.register("dropDescription")}
            placeholder="Six new pieces, back in stock for a limited run."
            className="border rounded-lg px-3 py-2 text-sm"
            rows={3}
          />
          {form.formState.errors.dropDescription && (
            <p className="text-xs text-destructive">{form.formState.errors.dropDescription.message}</p>
          )}
        </div>

        <div className="grid gap-1">
          <label className="text-sm font-medium">Image URL</label>
          <input
            {...form.register("imageUrl")}
            placeholder="https://..."
            className="border rounded-lg px-3 py-2 text-sm"
          />
          {form.formState.errors.imageUrl && (
            <p className="text-xs text-destructive">{form.formState.errors.imageUrl.message}</p>
          )}
        </div>

        <div className="grid gap-1">
          <label className="text-sm font-medium">Shop link</label>
          <input
            {...form.register("shopUrl")}
            placeholder="https://405.com/products/..."
            className="border rounded-lg px-3 py-2 text-sm"
          />
          {form.formState.errors.shopUrl && (
            <p className="text-xs text-destructive">{form.formState.errors.shopUrl.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isPending} className="w-fit">
          {isPending ? <Loader className="size-4 animate-spin" /> : "Send Announcement"}
        </Button>
      </form>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send this announcement to every user?</AlertDialogTitle>
            <AlertDialogDescription>
              This will email <strong>"{form.getValues("dropName")}"</strong> to everyone in
              your user list. This action can't be undone once sent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSend}>
              Yes, send it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}