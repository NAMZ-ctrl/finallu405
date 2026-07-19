
import { redirect } from "next/navigation";


export default async function ProductsPage() {
  redirect("/collections/all-products");
}
