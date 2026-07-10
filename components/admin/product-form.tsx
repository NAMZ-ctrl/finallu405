"use client";

import { useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import slugify from "slugify";
import { Product } from "@/app/generated/prisma/client";
import { insertProductSchema, updateProductSchema } from "@/libs/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { productDefaultValues } from "@/constants";
import { createProduct, updateProduct } from "@/actions/products.actions";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, X, Loader } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { UploadDropzone } from "@/libs/uploadthing"; // adjust to wherever you saved this
import Image from "next/image";

interface ProductFormProps {
  type: "Create" | "Update";
  product?: Product;
  productId?: string;
}

// id is optional on the form level since Create doesn't have one yet;
// updateProduct always receives it explicitly via { ...data, id: productId }
type ProductFormValues = z.infer<typeof insertProductSchema> & {
  id?: string;
};

// reusable field wrapper — same pattern as the shipping address form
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
      <label className="text-sm font-semibold text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

// reusable single-image preview + remove button, used for guide image and color image
function ImagePreview({
  url,
  onRemove,
}: {
  url: string;
  onRemove: () => void;
}) {
  return (
    <div className="relative w-20 h-20 rounded-lg border border-border overflow-hidden bg-muted">
      <Image src={url} alt="" fill sizes="80px" className="object-cover" />
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-1 right-1 bg-background text-foreground rounded-full p-0.5 border border-border hover:bg-destructive hover:text-destructive-foreground transition-colors"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground transition-colors";

// styling for UploadDropzone's internal parts via the `appearance` prop —
// avoids needing Tailwind v4 @custom-variant setup for ut-* classes
const dropzoneAppearance = {
  container: "border border-dashed border-border rounded-lg py-6",
  label: "text-foreground text-sm font-medium",
  allowedContent: "text-muted-foreground text-xs",
  button:
    "bg-black text-white hover:bg-neutral-800 rounded-lg px-4 py-2 text-sm font-medium",
};

export default function ProductForm({
  type,
  product,
  productId,
}: ProductFormProps) {
  const router = useRouter();
  const [isPending, startFormTransition] = useTransition();

  const form = useForm<ProductFormValues>({
    // cast needed: TS can't statically prove a ternary-selected resolver
    // matches a single generic, even though updateProductSchema is a strict
    // superset of insertProductSchema (via .extend({ id })).
    resolver: (type === "Update"
      ? zodResolver(updateProductSchema)
      : zodResolver(insertProductSchema)) as any,
    defaultValues:
      product && type === "Update"
        ? {
            ...product,
            sizes: (product as any).sizes ?? [],
            colors: (product as any).colors ?? [],
          }
        : productDefaultValues,
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  // sizes field array
  const {
    fields: sizeFields,
    append: appendSize,
    remove: removeSize,
  } = useFieldArray({ control, name: "sizes" });

  // colors field array
  const {
    fields: colorFields,
    append: appendColor,
    remove: removeColor,
  } = useFieldArray({ control, name: "colors" });

  const images = watch("images");
  const guide = watch("guide");
  const name = watch("name");

  // --- slug auto-generation ---
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    type === "Update",
  );

  useEffect(() => {
    if (!slugManuallyEdited && name) {
      setValue("slug", slugify(name, { lower: true, strict: true }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, slugManuallyEdited]);

  const resetSlugToAuto = () => {
    setSlugManuallyEdited(false);
    if (name) setValue("slug", slugify(name, { lower: true, strict: true }));
  };
  // --- end slug auto-generation ---

  const removeImageAt = (idx: number) => {
    setValue(
      "images",
      images.filter((_, i) => i !== idx),
    );
  };

  const onSubmit = (data: ProductFormValues) => {
    startFormTransition(async () => {
      if (type === "Create") {
        const res = await createProduct(data);
        if (!res.success) {
          toast.error(res.message ?? "Failed to create product");
          return;
        }
        toast.success("Product created successfully");
        router.push("/admin/products");
      } else {
        if (!productId) return;
        const res = await updateProduct({ ...data, id: productId });
        if (!res.success) {
          toast.error(res.message ?? "Failed to update product");
          return;
        }
        toast.success("Product updated successfully");
        router.push("/admin/products");
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-3xl mx-auto py-10 px-4 grid gap-8"
    >
      <div>
        <h1 className="text-2xl font-bold">
          {type === "Create" ? "Add Product" : "Edit Product"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Add necessary product information here
        </p>
      </div>

      {/* name */}
      <Field label="Product Name" error={errors.name?.message}>
        <input
          {...register("name")}
          placeholder="Product Name / Title"
          className={inputClass}
        />
      </Field>

      {/* slug */}
      <Field label="Slug" error={errors.slug?.message}>
        <div className="flex gap-2">
          <input
            {...register("slug")}
            placeholder="product-slug"
            className={inputClass}
            onChange={(e) => {
              setSlugManuallyEdited(true);
              setValue("slug", e.target.value);
            }}
          />
          {slugManuallyEdited && (
            <Button type="button" variant="outline" onClick={resetSlugToAuto}>
              Auto
            </Button>
          )}
        </div>
      </Field>

      {/* description */}
      <Field label="Product Description" error={errors.description?.message}>
        <textarea
          {...register("description")}
          placeholder="Product Description"
          rows={5}
          className={`${inputClass} resize-y`}
        />
      </Field>

      {/* guide */}
      <Field label="Size Guide Image" error={errors.guide?.message}>
        {guide ? (
          <ImagePreview url={guide} onRemove={() => setValue("guide", "")} />
        ) : (
          <UploadDropzone
            endpoint="imageUploader"
            appearance={dropzoneAppearance}
            onClientUploadComplete={(res) => {
              const url = res?.[0]?.appUrl ?? res?.[0]?.url;
              if (url) {
                setValue("guide", url);
                toast.success("Guide image uploaded");
              } else {
                toast.error("Upload completed but no file URL was returned");
              }
            }}
            onUploadError={(error: Error) => {
              toast.error(`Upload failed: ${error.message}`);
            }}
          />
        )}
      </Field>

      {/* images */}
      <Field
        label="Product Images"
        error={errors.images?.message as string | undefined}
      >
        <div className="grid gap-3">
          {images && images.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {images.map((url, idx) => (
                <ImagePreview
                  key={idx}
                  url={url}
                  onRemove={() => removeImageAt(idx)}
                />
              ))}
            </div>
          )}

          <UploadDropzone
            endpoint="imageUploader"
            appearance={dropzoneAppearance}
            onClientUploadComplete={(res) => {
              const url = res?.[0]?.appUrl ?? res?.[0]?.url;
              if (url) {
                setValue("images", [...(images ?? []), url]);
                toast.success("Image uploaded");
              } else {
                toast.error("Upload completed but no file URL was returned");
              }
            }}
            onUploadError={(error: Error) => {
              toast.error(`Upload failed: ${error.message}`);
            }}
          />
        </div>
      </Field>

      {/* category */}
      <Field label="Category" error={errors.category?.message}>
        <input
          {...register("category")}
          placeholder="e.g. sweatpants"
          className={inputClass}
        />
      </Field>

      {/* price + discount */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Price (₦)" error={errors.price?.message}>
          <input
            type="number"
            step="0.01"
            {...register("price", { valueAsNumber: true })}
            placeholder="0.00"
            className={inputClass}
          />
        </Field>
        <Field label="Discount (0–1)" error={errors.discount?.message}>
          <input
            type="number"
            step="0.01"
            {...register("discount", { valueAsNumber: true })}
            placeholder="0.0"
            className={inputClass}
          />
        </Field>
      </div>

      {/* sizes */}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground">
            Sizes & Stock
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendSize({ name: "", quantity: 0 })}
          >
            <Plus className="size-3.5 mr-1" />
            Add size
          </Button>
        </div>

        {sizeFields.length === 0 && (
          <p className="text-xs text-muted-foreground">No sizes added yet.</p>
        )}

        {sizeFields.map((field, idx) => (
          <div
            key={field.id}
            className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end"
          >
            <Field label="Name" error={errors.sizes?.[idx]?.name?.message}>
              <input
                {...register(`sizes.${idx}.name` as const)}
                placeholder="e.g. M"
                className={inputClass}
              />
            </Field>
            <Field
              label="Quantity"
              error={errors.sizes?.[idx]?.quantity?.message}
            >
              <input
                type="number"
                {...register(`sizes.${idx}.quantity` as const, {
                  valueAsNumber: true,
                })}
                placeholder="0"
                className={inputClass}
              />
            </Field>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => removeSize(idx)}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        {errors.sizes?.message && (
          <p className="text-xs text-destructive">
            {errors.sizes.message as string}
          </p>
        )}
      </div>

      {/* colors */}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground">
            Colors
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendColor({ hexCode: "#000000", color: "", image: [] })
            }
          >
            <Plus className="size-3.5 mr-1" />
            Add color
          </Button>
        </div>

        {colorFields.length === 0 && (
          <p className="text-xs text-muted-foreground">No colors added yet.</p>
        )}

        {colorFields.map((field, idx) => {
          const colorImage = watch(`colors.${idx}.image`);

          return (
            <div
              key={field.id}
              className="grid gap-3 border border-border rounded-lg p-4"
            >
              <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-3 items-end">
                <Controller
                  name={`colors.${idx}.hexCode` as const}
                  control={control}
                  render={({ field }) => (
                    <input
                      type="color"
                      {...field}
                      className="w-10 h-10 rounded-lg border border-border cursor-pointer"
                    />
                  )}
                />
                <Field
                  label="Color name"
                  error={errors.colors?.[idx]?.color?.message}
                >
                  <input
                    {...register(`colors.${idx}.color` as const)}
                    placeholder="e.g. black"
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Hex code"
                  error={errors.colors?.[idx]?.hexCode?.message}
                >
                  <input
                    {...register(`colors.${idx}.hexCode` as const)}
                    placeholder="#000000"
                    className={inputClass}
                  />
                </Field>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => removeColor(idx)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <Field
                label="Color image"
                error={
                  errors.colors?.[idx]?.image?.message as string | undefined
                }
              >
                {colorImage && colorImage.length > 0 ? (
                  <ImagePreview
                    url={colorImage[0]}
                    onRemove={() => setValue(`colors.${idx}.image`, [])}
                  />
                ) : (
                  <UploadDropzone
                    endpoint="imageUploader"
                    appearance={dropzoneAppearance}
                    onClientUploadComplete={(res) => {
                      const url = res?.[0]?.appUrl ?? res?.[0]?.url;
                      if (url) {
                        setValue(`colors.${idx}.image`, [url]);
                        toast.success("Image uploaded");
                      } else {
                        toast.error("Upload completed but no file URL was returned");
                      }
                    }}
                    onUploadError={(error: Error) => {
                      toast.error(`Upload failed: ${error.message}`);
                    }}
                  />
                )}
              </Field>
            </div>
          );
        })}
        {errors.colors?.message && (
          <p className="text-xs text-destructive">
            {errors.colors.message as string}
          </p>
        )}
      </div>

      {/* actions */}
      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-12"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1 h-12" disabled={isPending}>
          {isPending ? (
            <Loader className="size-4 animate-spin" />
          ) : type === "Create" ? (
            "Add Product"
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  );
}