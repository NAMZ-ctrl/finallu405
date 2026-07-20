import { Metadata } from "next";
import { requireAdmin } from "@/libs/auth-guard";
import { getAllOrders } from "@/actions/order.action";
import { auth } from "@/auth";
import OrdersClient from "./admin-order-client";
export const metadata: Metadata = {
  title: "order page",
};

export default async function AdminOrder(props: {
  searchParams: Promise<{ page: string; status: string }>;
}) {
  await requireAdmin();

  const { page, status } = await props.searchParams;
  const currentPage = page ? Number(page) : 1;
  const session = await auth();
  if (session?.user.role !== "admin") throw new Error("User not authorized");
  const { data, totalPages } = await getAllOrders({
    page: currentPage,
    status: status as
      | "PENDING"
      | "PROCESSING"
      | "DELIVERED"
      | "CANCELLED"
      | undefined,
  });

  return (
    <OrdersClient
  orders={data}
  totalPages={totalPages}
  currentPage={currentPage}
  currentStatus={status ?? "ALL"}
/>
  );
}
