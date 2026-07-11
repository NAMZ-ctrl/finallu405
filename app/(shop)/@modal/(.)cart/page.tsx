// app/@modal/(.)cart/page.tsx
import { getMyCart } from "@/actions/cart.action";
import CartDrawer from "@/components/parallel/cart-drawer";

export default async function CartModal() {
  const cart = await getMyCart();
  console.log('parallel cart: ' ,cart)
  return (
    <>
      <CartDrawer cart={cart}/>
    </>
  );
}