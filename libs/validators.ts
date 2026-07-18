import { z } from "zod";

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
  variants: z.array(variantInputSchema).min(1, "At least one variant is required"),
});

export const updateProductSchema = insertProductSchema.extend({
  id: z.string().min(1, "Product ID is required"),
});

export type ProductInterface = z.infer<typeof insertProductSchema>;

export const signInFormSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// cart schema — color is now optional since SIZE_ONLY products have none
export const cartSchema = z.object({
  productId: z.string().min(1, "id is required"),
  name: z.string().min(1, "name is required"),
  slug: z.string().min(1, "slug is required"),
  qty: z.coerce.number(),
  size: z.string().min(1, "size is required"),
  color: z.string().optional().nullable(),
  image: z.string().min(1, "Image is required"),
  price: z.coerce.number(),
});

export const insertCartSchema = z.object({
  items: z.array(cartSchema),
  itemsPrice: z.coerce.number(),
  totalPrice: z.coerce.number(),
  shippingPrice: z.coerce.number(),
  taxPrice: z.coerce.number(),
  sessionCartId: z.string().min(1, "session cart Id is required"),
  userId: z.string().optional().nullable(),
});

export const instantBuySchema = z.object({
  productID: z.string().min(1, "id is required"),
  name: z.string().min(1, "name is required"),
  slug: z.string().min(1, "slug is required"),
  qty: z.coerce.number(),
  size: z.string().min(1, "size is required"),
  color: z.string().optional().nullable(),
  image: z.string().min(1, "Image is required"),
  price: z.coerce.number(),
  userID: z.string().min(1, "user id is required"),
});

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "FCT",
] as const;

export const ShippingAddressSchema = z.object({
  email: z.email("email is required"),
  country: z.literal("Nigeria", { message: "We currently only ship within Nigeria" }),
  firstName: z.string().min(1, "name must be at least one character"),
  lastName: z.string().min(1, "last name is required"),
  address: z.string().min(1, "address is required"),
  suite: z.string().optional(),
  city: z.string().min(1, "city must be at least one character"),
  state: z.enum(NIGERIAN_STATES, { message: "Please select a valid Nigerian state" }),
  postalCode: z.string().min(2, "must at least be two characters").optional(),
  phoneNumber: z.string().min(2, "must at least be two characters"),
});

export const SignUpSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.email("email is not valid"),
  password: z.string().min(3, "password must be at least 6 characters"),
  confirmPassword: z.string().min(3, "password must be at least 6 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "password does not match",
  path: ["confirmPassword"],
});

export const insertOrderSchema = z.object({
  userId: z.string().min(1, "user id is required"),
  itemsPrice: z.coerce.number(),
  totalPrice: z.coerce.number(),
  shippingPrice: z.coerce.number(),
  taxPrice: z.coerce.number(),
  shippingAddress: ShippingAddressSchema,
  paymentMethod: z.string().min(1, "payment method is required"),
});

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
export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignUpError = z.core.$ZodFlattenedError<SignUpInput>["fieldErrors"];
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
  createdAt: Date;
  updatedAt: Date;
  paidAt: Date | null;
  isPaid: boolean;
  isDelivered: boolean;
  DeliveredAt: Date | null;
  orderItems: z.infer<typeof insertOrderItemSchema>[];
  user: { email: string; name: string };
};