import { z } from "zod";
export const AnnouncementSchema = z
  .object({
    type: z.enum(["NEW_DROP", "DISCOUNT", "COMING_SOON", "RESTOCK"]),
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    shopUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    discountCode: z.string().optional(),
    discountPercent: z.number().optional(), // no coerce — form handles conversion via valueAsNumber
    launchDate: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "DISCOUNT") {
      if (!data.discountCode) {
        ctx.addIssue({
          code: "custom",
          path: ["discountCode"],
          message: "Discount code is required",
        });
      }
      if (data.discountPercent === undefined || Number.isNaN(data.discountPercent)) {
        ctx.addIssue({
          code: "custom",
          path: ["discountPercent"],
          message: "Percent off is required",
        });
      }
    }

    if (data.type === "COMING_SOON") {
      if (!data.launchDate) {
        ctx.addIssue({
          code: "custom",
          path: ["launchDate"],
          message: "Launch date is required",
        });
      }
    }

    if (data.type !== "COMING_SOON" && !data.shopUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["shopUrl"],
        message: "Shop link is required",
      });
    }
  });

export type AnnouncementInput = z.infer<typeof AnnouncementSchema>;
export type AnnouncementType = AnnouncementInput["type"];

// variant replaces both sizeInputSchema and colorInputSchema
const variantInputSchema = z.object({
  size: z.string().min(1, "Size name is required"),
  quantity: z.coerce.number().min(0, "Quantity cannot be negative"),
  color: z.string().optional().nullable(),
  hexCode: z.string().optional().nullable(),
  image: z.array(z.string().url()).optional().default([]),
});

export const insertProductSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters long"),
  slug: z.string().min(3, "Product slug must be at least 3 characters long"),
  category: z.string().min(3, "Category must be at least 3 characters long"),
  description: z.string().min(3, "Description must be at least 3 characters long"),
  discount: z.number().min(0).max(1),
  price: z.number().min(0),
  images: z.array(z.string().url()).min(1, "At least one image URL is required"),
  guide: z.string().min(1, "Guide is required"),
  productType: z.enum(["SIZE_ONLY", "SIZE_COLOR"]),
  deliveryInfo: z.string().optional(),
  variants: z.array(variantInputSchema).min(1, "At least one variant is required"),
});

export const updateProductSchema = insertProductSchema.extend({
  id: z.string().min(1, "Product ID is required"),
});

export type ProductInterface = z.infer<typeof insertProductSchema>;

// Admin-only from here on. Shoppers never see this form — there is no
// customer sign-in/sign-up anymore. Kept for the admin auth flow only.
export const signInFormSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// cart schema — color is optional/nullable since SIZE_ONLY products have none
export const cartSchema = z.object({
  productId: z.string().min(1, "id is required"),
  name: z.string().min(1, "name is required"),
  slug: z.string().min(1, "slug is required"),
  qty: z.coerce.number().min(1, "quantity must be at least 1"),
  size: z.string().min(1, "size is required"),
  color: z.string().optional().nullable(),
  image: z.string().min(1, "Image is required"),
  price: z.coerce.number().min(0, "price cannot be negative"),
});

export const insertCartSchema = z.object({
  items: z.array(cartSchema),
  itemsPrice: z.coerce.number(),
  totalPrice: z.coerce.number(),
  shippingPrice: z.coerce.number(),
  taxPrice: z.coerce.number(),
  sessionCartId: z.string().min(1, "session cart Id is required"),
  // Never set by the shopper-facing cart flow. Only relevant if an admin
  // test-order or legacy path attaches a cart to a User directly.
  userId: z.string().optional().nullable(),
});

// No userID anymore — buy-now is fully guest, same as regular checkout.
export const instantBuySchema = z.object({
  productID: z.string().min(1, "id is required"),
  name: z.string().min(1, "name is required"),
  slug: z.string().min(1, "slug is required"),
  qty: z.coerce.number().min(1, "quantity must be at least 1"),
  size: z.string().min(1, "size is required"),
  color: z.string().optional().nullable(),
  image: z.string().min(1, "Image is required"),
  price: z.coerce.number().min(0, "price cannot be negative"),
});

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "FCT",
] as const;

// email here is the single source of truth for the order's guestEmail —
// createOrder reads shippingAddress.email and must explicitly copy it onto
// the `guestEmail` column when building the Prisma create() payload, since
// Order.guestEmail is a real required DB column that insertOrderSchema
// deliberately does NOT produce (avoids two places email could diverge).
export const ShippingAddressSchema = z.object({
  email: z.email("email is required"),
  country: z.literal("Nigeria", { message: "We currently only ship within Nigeria" }),
  firstName: z.string().min(1, "name must be at least one character"),
  lastName: z.string().min(1, "last name is required"),
  address: z.string().min(1, "address is required"),
  suite: z.string().optional(),
  city: z.string().min(1, "city must be at least one character"),
  state: z.enum(NIGERIAN_STATES, { message: "Please select a valid Nigerian state" }),
  postalCode: z.string().min(2, "must at least be two characters").optional().or(z.literal("")),
  phoneNumber: z.string().min(2, "must at least be two characters"),
});

// insertOrderSchema no longer requires userId — orders are guest by default.
// guestEmail is intentionally NOT a field here — see note above.
export const insertOrderSchema = z.object({
  itemsPrice: z.coerce.number(),
  totalPrice: z.coerce.number(),
  shippingPrice: z.coerce.number(),
  taxPrice: z.coerce.number(),
  shippingAddress: ShippingAddressSchema,
  paymentMethod: z.string().min(1, "payment method is required"),
});

// The exact shape createOrder must pass to prisma.order.create — extends
// the validated order data with the two DB-required fields the schema
// itself doesn't produce (guestEmail derived from shippingAddress.email,
// accessToken generated separately or left to the Prisma default).
export type OrderCreateData = z.infer<typeof insertOrderSchema> & {
  guestEmail: string;
};

export const insertOrderItemSchema = z.object({
  productId: z.string().min(1, "product id is required"),
  slug: z.string().min(1, "slug is required"),
  image: z.string().min(1, "image is required"),
  name: z.string().min(1, "name is required"),
  price: z.coerce.number(),
  qty: z.coerce.number(),
});

export const paymentResultSchema = z.object({
  id: z.string(),
  status: z.string(),
  email_address: z.email(),
  pricePaid: z.string(),
});

export const NewDropSchema = z.object({
  dropName: z.string().min(2, "Drop name is required"),
  dropDescription: z.string().min(10, "Description should be at least 10 characters"),
  imageUrl: z.string().url("Must be a valid image URL"),
  shopUrl: z.string().url("Must be a valid shop URL"),
});

export type NewDropInput = z.infer<typeof NewDropSchema>;
export type PaymentResultSchema = z.infer<typeof paymentResultSchema>;
export type SignInInput = z.infer<typeof signInFormSchema>;
export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;
export type SignInError = z.core.$ZodFlattenedError<SignInInput>["fieldErrors"];
export type ShippingAddressError = z.core.$ZodFlattenedError<ShippingAddress>["fieldErrors"];
export type InsertCart = z.infer<typeof insertCartSchema>;
export type Cart = z.infer<typeof cartSchema>;
export type CartError = z.core.$ZodFlattenedError<Cart>["fieldErrors"];
export type InsertCartError = z.core.$ZodFlattenedError<InsertCart>["fieldErrors"];
export type InsertItemOrder = z.infer<typeof insertOrderSchema>;

export type Order = z.infer<typeof insertCartSchema> & {
  id: string;
  guestEmail: string;
  accessToken: string;
  createdAt: Date;
  paidAt: Date | null;
  isPaid: boolean;
  isDelivered: boolean;
  deliveredAt: Date | null;
  orderItems: z.infer<typeof insertOrderItemSchema>[];
  user?: { email: string; name: string } | null;
};