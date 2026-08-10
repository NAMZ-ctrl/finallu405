export const productDefaultValues = {
  name: "",
  slug: "",
  description: "",
  deliveryInfo: "",
  price: 0,
  discount: 0,
  images: [],
  category: "",
  guide: "",
  sizes: [] as { name: string; quantity: number }[],
  colors: [] as { hexCode: string; color: string; image: string[] }[],
};