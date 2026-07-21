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
import { Loader, X } from "lucide-react";
import { toast } from "sonner";
import { UploadDropzone } from "@/libs/uploadthing";
import Image from "next/image";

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

const inputClass =
  "w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground transition-colors";

const dropzoneAppearance = {
  container: "border border-dashed border-border rounded-lg py-6",
  label: "text-foreground text-sm font-medium",
  allowedContent: "text-muted-foreground text-xs",
  button:
    "bg-black text-white hover:bg-neutral-800 rounded-lg px-4 py-2 text-sm font-medium",
};

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function AnnouncementForm() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<AnnouncementInput>({
    resolver: zodResolver(AnnouncementSchema),
    defaultValues: EMPTY_VALUES,
  });

  const type = form.watch("type");
  const imageUrl = form.watch("imageUrl");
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
      <form onSubmit={form.handleSubmit(onValid)} className="grid gap-5 max-w-xl">
        {/* type */}
        <Field label="Announcement type">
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
        </Field>

        {/* title */}
        <Field
          label={config.titleLabel}
          error={form.formState.errors.title?.message}
        >
          <input
            {...form.register("title")}
            placeholder={config.titlePlaceholder}
            className={inputClass}
          />
        </Field>

        {/* description */}
        <Field
          label="Description"
          error={form.formState.errors.description?.message}
        >
          <textarea
            {...form.register("description")}
            placeholder={config.descriptionPlaceholder}
            className={`${inputClass} resize-y`}
            rows={3}
          />
        </Field>

        {/* discount fields */}
        {config.showDiscountFields && (
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Discount code"
              error={form.formState.errors.discountCode?.message}
            >
              <input
                {...form.register("discountCode")}
                placeholder="SAVE20"
                className={inputClass}
              />
            </Field>
            <Field
              label="Percent off"
              error={form.formState.errors.discountPercent?.message}
            >
              <input
                type="number"
                {...form.register("discountPercent", { valueAsNumber: true })}
                placeholder="20"
                className={inputClass}
              />
            </Field>
          </div>
        )}

        {/* launch date */}
        {config.showLaunchDate && (
          <Field
            label="Launch date"
            error={form.formState.errors.launchDate?.message}
          >
            <input
              type="date"
              {...form.register("launchDate")}
              className={inputClass}
            />
          </Field>
        )}

        {/* image — UploadThing instead of URL input */}
        <Field
          label="Announcement image"
          error={form.formState.errors.imageUrl?.message}
        >
          {imageUrl ? (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border bg-muted">
              <Image
                src={imageUrl}
                alt="Announcement image"
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => form.setValue("imageUrl", "")}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background border border-border flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ) : (
            <UploadDropzone
              endpoint="imageUploader"
              appearance={dropzoneAppearance}
              onClientUploadComplete={(res) => {
                const url = res?.[0]?.appUrl ?? res?.[0]?.url;
                if (url) {
                  form.setValue("imageUrl", url);
                  toast.success("Image uploaded");
                } else {
                  toast.error("Upload completed but no URL returned");
                }
              }}
              onUploadError={(error) => {
                toast.error(`Upload failed: ${error.message}`);
              }}
            />
          )}
        </Field>

        {/* shop url */}
        <Field
          label={config.shopUrlLabel}
          error={form.formState.errors.shopUrl?.message}
        >
          <input
            {...form.register("shopUrl")}
            placeholder="https://405rewritetheworld.xyz/products/..."
            className={inputClass}
          />
        </Field>

        <Button type="submit" disabled={isPending} className="w-fit">
          {isPending ? (
            <Loader className="size-4 animate-spin" />
          ) : (
            `Send ${config.label} announcement`
          )}
        </Button>
      </form>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send this to every subscriber?</AlertDialogTitle>
            <AlertDialogDescription>
              This will email everyone on your subscriber list to{" "}
              {config.dialogVerb}:{" "}
              <strong>&ldquo;{form.getValues("title")}&rdquo;</strong>. This
              action can&apos;t be undone once sent.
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