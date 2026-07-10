import { z } from "zod";
import { id } from "zod/v4/locales";

const sizeInputSchema = z.object({
  name: z.string().min(1, "Size name is required"),
  quantity: z.coerce.number().min(0, "Quantity cannot be negative"),
});

const colorInputSchema = z.object({
  hexCode: z.string().min(1, "Hex code is required"),
  color: z.string().min(1, "Color name is required"),
  image: z.array(z.url()).min(1, "At least one image is required"),
});

export const insertProductSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters long"),
  slug: z.string().min(3, "Product slug must be at least 3 characters long"),
  category: z.string().min(3, "Category must be at least 3 characters long"),
  description: z.string().min(3, "Description must be at least 3 characters long"),
  discount: z.number().min(0, "Discount must be at least 0").max(1, "Discount cannot be more than 1"),
  price: z.number().min(0, "Price must be at least 0"),
  images: z.array(z.url()).min(1, "at least one image URL is required"),
  guide: z.string().min(1, "Guide is required"),
  sizes: z.array(sizeInputSchema).min(1, "At least one size is required"),
  colors: z.array(colorInputSchema).min(1, "At least one color is required"),
});
// scema for updating product
export const updateProductSchema = insertProductSchema.extend({
  id: z.string().min(1, "Product ID is required"),
})

export type ProductInterface = z.infer<typeof insertProductSchema>;

export const signInFormSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "password must be at least 6 characters"),
});

// cart schema
export const cartSchema = z.object({
  productId: z.string().min(1, "id is required"),
  name: z.string().min(1, "name is required"),
  slug: z.string().min(1, "slug is required"),
  qty: z.coerce.number(),
  size: z.string().min(1, "size is required"),
  color: z.string().min(1, "color is required"),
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

// schema for instant buy
export const instantBuySchema = z.object({
  productID: z.string().min(1, "id is required"),
  name: z.string().min(1, "name is required"),
  slug: z.string().min(1, "slug is required"),
  qty: z.coerce.number(),
  size: z.string().min(1, "size is required"),
  color: z.string().min(1, "color is required"),
  image: z.string().min(1, "Image is required"),
  price: z.coerce.number(),
  userID: z.string().min(1, "user id is required"),
})

// Nigerian states — used to restrict the shipping address form to real states
export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "FCT",
] as const;

// shipping address schema — locked to Nigeria only, state restricted to real states
export const ShippingAddressSchema = z.object({
  email: z.email('email is required'),
  country: z.literal("Nigeria", { message: "We currently only ship within Nigeria" }),
  firstName: z.string().min(1, 'name must be at least one character'),
  lastName: z.string().min(1, 'last name is required'),
  address: z.string().min(1, 'address is required'),
  suite: z.string().optional(),
  city: z.string().min(1, 'city must be at least one character'),
  state: z.enum(NIGERIAN_STATES, { message: "Please select a valid Nigerian state" }),
  postalCode: z.string().min(2, "must at least be two characters"),
  phoneNumber: z.string().min(2, "must at least be two characters")
})

// signing up 
export const SignUpSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.email('email is not valid'),
  password: z.string().min(3, 'password must be at least 6 characters'),
  confirmPassword: z.string().min(3, 'password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {message: 'password does not match', path: ['confirmPassword']});

// schema for order 
export const insertOrderSchema = z.object({
  userId: z.string().min(1, "user id is required"),
  itemsPrice: z.coerce.number(),
  totalPrice: z.coerce.number(),
  shippingPrice: z.coerce.number(),
  taxPrice: z.coerce.number(),
  shippingAddress: ShippingAddressSchema,
  paymentMethod: z.string().min(1, "payment method is required"),

})

// schema for inserting order items
export const insertOrderItemSchema = z.object({
  productId: z.string().min(1, "product id is required"),
  slug: z.string().min(1, "slug is required"),
  image: z.string().min(1, "image is required"),
  name: z.string().min(1, "name is required"),
  price: z.coerce.number(),
  qty: z.coerce.number(),

})

export type SignInInput = z.infer<typeof signInFormSchema>;
export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignUpError = z.core.$ZodFlattenedError<SignUpInput>["fieldErrors"];
export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;
export type SignInError = z.core.$ZodFlattenedError<SignInInput>["fieldErrors"];
export type ShippingAddressError = z.core.$ZodFlattenedError<ShippingAddress>["fieldErrors"]
export type InsertCart = z.infer<typeof insertCartSchema>;
export type Cart = z.infer<typeof cartSchema>;
export type CartError = z.core.$ZodFlattenedError<Cart>["fieldErrors"]
export type InsertCartError = z.core.$ZodFlattenedError<InsertCart>["fieldErrors"];
export type InsertItemOrder = z.infer<typeof insertOrderSchema>;
export type Order= z.infer<typeof insertCartSchema> & {
  id : string;
  createdAt: Date;
  updatedAt: Date;
  paidAt: Date | null;
  isPaid: boolean;
  isDelivered: boolean;
  DeliveredAt: Date | null;
  orderItems: z.infer<typeof insertOrderItemSchema>[];
  user: {
    email: string;
    name: string;};
  
};