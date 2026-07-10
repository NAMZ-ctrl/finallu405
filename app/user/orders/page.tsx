// app/user/orders/page.tsx
import { Metadata } from "next";
import { getMyOrders } from "@/actions/order.action";
import { formatCurrency, formatId } from "@/libs/helper";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@/components/shared/pagination";

interface OrderPageProps {
  searchParams: Promise<{ page: string }>;
}

export const metadata: Metadata = {
  title: "My orders",
};

export default async function OrdersPage({ searchParams }: OrderPageProps) {
  const { page } = await searchParams;
  const currentPage = Number(page) || 1;

  const { data: orders, totalPages } = await getMyOrders({
    page: currentPage,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Orders</h1>

      {!orders || orders.length === 0 ? (
        <div className="py-10">
          <p className="text-sm text-muted-foreground mb-3">
            You haven't placed any orders yet.
          </p>
          <Link
            href="/collections/all-products"
            className="text-sm underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Delivered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {formatId(order.id)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Date(order.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {formatCurrency(Number(order.totalPrice))}
                  </TableCell>
                  <TableCell>
                    {order.isPaid ? (
                      <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/15">
                        <Check className="size-3 mr-1" />
                        Paid
                      </Badge>
                    ) : (
                      <Badge className="bg-destructive/15 text-destructive hover:bg-destructive/15">
                        <X className="size-3 mr-1" />
                        Not paid
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {order.isDelivered ? (
                      <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/15">
                        <Check className="size-3 mr-1" />
                        Delivered
                      </Badge>
                    ) : (
                      <Badge className="bg-muted text-muted-foreground hover:bg-muted">
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/order/${order.id}`}>View</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination page={currentPage} totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}