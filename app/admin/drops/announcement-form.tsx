"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AnnouncementSchema,
  AnnouncementInput,
  AnnouncementType,
} from "@/libs/validators";
import { triggerAnnouncementEmail } from "@/actions/email.action";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

const CONFIG: Record<
  AnnouncementType,
  {
    label: string;
    titleLabel: string;
    titlePlaceholder: string;
    descriptionPlaceholder: string;
    shopUrlLabel: string;
    showDiscountFields: boolean;
    showLaunchDate: boolean;
    dialogVerb: string;
    successMessage: string;
  }
> = {
  NEW_DROP: {
    label: "New drop",
    titleLabel: "Drop name",
    titlePlaceholder: "The Reset Collection",
    descriptionPlaceholder: "Six new pieces, back in stock for a limited run.",
    shopUrlLabel: "Shop link",
    showDiscountFields: false,
    showLaunchDate: false,
    dialogVerb: "announce this drop",
    successMessage: "Drop announcement sent",
  },
  DISCOUNT: {
    label: "Discount",
    titleLabel: "Offer name",
    titlePlaceholder: "Weekend Flash Sale",
    descriptionPlaceholder: "20% off everything, this weekend only.",
    shopUrlLabel: "Shop link",
    showDiscountFields: true,
    showLaunchDate: false,
    dialogVerb: "send this discount",
    successMessage: "Discount announcement sent",
  },
  COMING_SOON: {
    label: "Coming soon",
    titleLabel: "Teaser title",
    titlePlaceholder: "Something new is coming",
    descriptionPlaceholder: "Get ready — the next collection drops soon.",
    shopUrlLabel: "Shop link (optional)",
    showDiscountFields: false,
    showLaunchDate: true,
    dialogVerb: "send this teaser",
    successMessage: "Teaser sent",
  },
  RESTOCK: {
    label: "Restock",
    titleLabel: "Item name",
    titlePlaceholder: "The Utility Jacket",
    descriptionPlaceholder: "Back in stock in every size.",
    shopUrlLabel: "Shop link",
    showDiscountFields: false,
    showLaunchDate: false,
    dialogVerb: "announce this restock",
    successMessage: "Restock announcement sent",
  },
};

const EMPTY_VALUES: AnnouncementInput = {
  type: "NEW_DROP",
  title: "",
  description: "",
  imageUrl: "",
  shopUrl: "",
  discountCode: "",
  discountPercent: undefined,
  launchDate: "",
};

export default function AnnouncementForm() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<AnnouncementInput>({
    resolver: zodResolver(AnnouncementSchema),
    defaultValues: EMPTY_VALUES,
  });

  const type = form.watch("type");
  const config = CONFIG[type];

  const onValid = () => setShowConfirm(true);

  const handleConfirmSend = () => {
    setShowConfirm(false);
    const values = form.getValues();

    startTransition(async () => {
      const res = await triggerAnnouncementEmail(values);
      if (res.success) {
        toast.success(res.message ?? config.successMessage);
        form.reset({ ...EMPTY_VALUES, type });
      } else {
        toast.error(res.message ?? "Failed to send");
      }
    });
  };

  return (
    <>
      <form onSubmit={form.handleSubmit(onValid)} className="grid gap-4">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Announcement type</label>
          <Select
            value={type}
            onValueChange={(v) => form.setValue("type", v as AnnouncementType)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CONFIG).map(([value, cfg]) => (
                <SelectItem key={value} value={value}>
                  {cfg.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-1">
          <label className="text-sm font-medium">{config.titleLabel}</label>
          <input
            {...form.register("title")}
            placeholder={config.titlePlaceholder}
            className="border rounded-lg px-3 py-2 text-sm"
          />
          {form.formState.errors.title && (
            <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
          )}
        </div>

        <div className="grid gap-1">
          <label className="text-sm font-medium">Description</label>
          <textarea
            {...form.register("description")}
            placeholder={config.descriptionPlaceholder}
            className="border rounded-lg px-3 py-2 text-sm"
            rows={3}
          />
          {form.formState.errors.description && (
            <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
          )}
        </div>

        {config.showDiscountFields && (
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label className="text-sm font-medium">Discount code</label>
              <input
                {...form.register("discountCode")}
                placeholder="SAVE20"
                className="border rounded-lg px-3 py-2 text-sm"
              />
              {form.formState.errors.discountCode && (
                <p className="text-xs text-destructive">{form.formState.errors.discountCode.message}</p>
              )}
            </div>
            <div className="grid gap-1">
              <label className="text-sm font-medium">Percent off</label>
              <input
                type="number"
                {...form.register("discountPercent", { valueAsNumber: true })}
                placeholder="20"
                className="border rounded-lg px-3 py-2 text-sm"
              />
              {form.formState.errors.discountPercent && (
                <p className="text-xs text-destructive">{form.formState.errors.discountPercent.message}</p>
              )}
            </div>
          </div>
        )}

        {config.showLaunchDate && (
          <div className="grid gap-1">
            <label className="text-sm font-medium">Launch date</label>
            <input
              type="date"
              {...form.register("launchDate")}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            {form.formState.errors.launchDate && (
              <p className="text-xs text-destructive">{form.formState.errors.launchDate.message}</p>
            )}
          </div>
        )}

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
          <label className="text-sm font-medium">{config.shopUrlLabel}</label>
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
          {isPending ? <Loader className="size-4 animate-spin" /> : `Send ${config.label} announcement`}
        </Button>
      </form>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send this to every subscriber?</AlertDialogTitle>
            <AlertDialogDescription>
              This will email everyone on your subscriber list to {config.dialogVerb}:{" "}
              <strong>&ldquo;{form.getValues("title")}&rdquo;</strong>. This action can&apos;t be undone once sent.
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