"use client";

import { useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import slugify from "slugify";
import { Product } from "@/prisma/app/generated/prisma/client";
import { insertProductSchema, updateProductSchema } from "@/libs/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { productDefaultValues } from "@/constants";
import { createProduct, updateProduct } from "@/actions/products.actions";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, X, Loader, Check } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { UploadDropzone } from "@/libs/uploadthing";
import Image from "next/image";

interface ProductFormProps {
  type: "Create" | "Update";
  product?: Product & { variants?: any[] };
  productId?: string;
}

type ProductFormValues = z.infer<typeof insertProductSchema> & { id?: string };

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
    resolver: (type === "Update"
      ? zodResolver(updateProductSchema)
      : zodResolver(insertProductSchema)) as any,
    defaultValues:
      product && type === "Update"
        ? {
            ...product,
            productType: product.productType ?? "SIZE_ONLY",
            variants: product.variants ?? [],
            deliveryInfo: product.deliveryInfo ?? undefined, // ← null → undefined
          }
        : { ...productDefaultValues, productType: "SIZE_ONLY", variants: [] },
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: "variants" });

  const images = watch("images");
  const guide = watch("guide");
  const name = watch("name");
  const productType = watch("productType");
  const isSizeColor = productType === "SIZE_COLOR";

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
      <Field
        label="Delivery Information (optional)"
        error={errors.deliveryInfo?.message}
      >
        <textarea
          {...register("deliveryInfo")}
          placeholder="e.g. Ships within 2-3 business days. Free returns within 7 days of delivery."
          rows={4}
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
            onUploadError={(error) => {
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
            onUploadError={(error) => {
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

      {/* product type */}
      <Field label="Product Type" error={(errors as any).productType?.message}>
        <select {...register("productType")} className={inputClass}>
          <option value="SIZE_ONLY">Sizes Only</option>
          <option value="SIZE_COLOR">Size &amp; Color Variants</option>
        </select>
        <p className="text-xs text-muted-foreground mt-1">
          {isSizeColor
            ? "Each size + color combination has its own stock quantity."
            : "Sizes only — no color variants. Each size has its own stock quantity."}
        </p>
      </Field>

      {/* variants */}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground">
            {isSizeColor ? "Size & Color Variants" : "Sizes & Stock"}
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendVariant(
                {
                  size: "",
                  quantity: 0,
                  color: isSizeColor ? "" : null,
                  hexCode: isSizeColor ? "#000000" : null,
                  image: [],
                },
                { shouldFocus: false }, // ← prevents scroll-to-new-field
              )
            }
          >
            <Plus className="size-3.5 mr-1" />
            Add {isSizeColor ? "variant" : "size"}
          </Button>
        </div>

        {variantFields.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No variants added yet.
          </p>
        )}

        {variantFields.map((field, idx) => {
          const variantImage = watch(`variants.${idx}.image`);
          const assignedImage = variantImage?.[0];

          return (
            <div
              key={field.id}
              className="grid gap-4 border border-border rounded-lg p-4"
            >
              <div
                className={`grid gap-3 items-end ${
                  isSizeColor
                    ? "grid-cols-[1fr_1fr_auto_1fr_auto]"
                    : "grid-cols-[1fr_1fr_auto]"
                }`}
              >
                <Field
                  label="Size"
                  error={errors.variants?.[idx]?.size?.message}
                >
                  <input
                    {...register(`variants.${idx}.size` as const)}
                    placeholder="e.g. M"
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Quantity"
                  error={errors.variants?.[idx]?.quantity?.message}
                >
                  <input
                    type="number"
                    {...register(`variants.${idx}.quantity` as const, {
                      valueAsNumber: true,
                    })}
                    placeholder="0"
                    className={inputClass}
                  />
                </Field>

                {isSizeColor && (
                  <>
                    <Controller
                      name={`variants.${idx}.hexCode` as const}
                      control={control}
                      render={({ field }) => (
                        <input
                          type="color"
                          value={field.value ?? "#000000"}
                          onChange={field.onChange}
                          className="w-10 h-10 rounded-lg border border-border cursor-pointer"
                        />
                      )}
                    />
                    <Field
                      label="Color name"
                      error={(errors.variants?.[idx] as any)?.color?.message}
                    >
                      <input
                        {...register(`variants.${idx}.color` as const)}
                        placeholder="e.g. Black"
                        className={inputClass}
                      />
                    </Field>
                  </>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => removeVariant(idx)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              {isSizeColor && (
                <div className="grid gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Assign image for this color
                    {assignedImage && (
                      <span className="ml-2 text-xs text-muted-foreground font-normal">
                        (click to change or click assigned image to remove)
                      </span>
                    )}
                  </p>

                  {images && images.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {images.map((url, imgIdx) => {
                        const isAssigned = assignedImage === url;
                        return (
                          <button
                            key={imgIdx}
                            type="button"
                            title={
                              isAssigned
                                ? "Click to unassign"
                                : "Click to assign"
                            }
                            onClick={() =>
                              setValue(
                                `variants.${idx}.image`,
                                isAssigned ? [] : [url],
                              )
                            }
                            className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200
                              ${
                                isAssigned
                                  ? "border-foreground ring-2 ring-foreground ring-offset-2"
                                  : "border-border hover:border-foreground/50"
                              }`}
                          >
                            <Image
                              src={url}
                              alt={`Product image ${imgIdx + 1}`}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                            {isAssigned && (
                              <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                                  <Check className="size-3 text-black" />
                                </span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground bg-muted rounded-lg px-3 py-2">
                      Upload product images above first, then come back here to
                      assign one to this color.
                    </p>
                  )}

                  {(errors.variants?.[idx] as any)?.image?.message && (
                    <p className="text-xs text-destructive">
                      {(errors.variants?.[idx] as any).image.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {(errors.variants as any)?.message && (
          <p className="text-xs text-destructive">
            {(errors.variants as any).message}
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
