// app/admin/discounts/page.tsx
import { getAllDiscountCodes } from "@/actions/discount.action";
import DiscountsClient from "./discounts-client";
import { requireAdmin } from "@/libs/auth-guard";

export default async function AdminDiscountsPage() {
  await requireAdmin();
  
  const codes = await getAllDiscountCodes();
  return <DiscountsClient codes={codes} />;
}