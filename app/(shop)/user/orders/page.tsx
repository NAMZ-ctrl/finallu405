// app/(shop)/user/orders/page.tsx
import { Metadata } from "next";
import { getMyOrders } from "@/actions/order.action";
import { formatCurrency, formatId } from "@/libs/helper";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Package } from "lucide-react";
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
    <div className="w-full min-w-0">
      <h1 className="text-2xl font-bold tracking-tight mb-1">Orders</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Track and review your past purchases.
      </p>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center border border-dashed border-border rounded-xl">
          <Package className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            You haven't placed any orders yet.
          </p>
          <Link
            href="/collections/all-products"
            className="text-sm font-medium underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="w-full min-w-0 rounded-xl border border-border overflow-x-auto">
          <Table className="min-w-max">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">ID</TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Date</TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Total</TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Paid</TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Delivered</TableHead>
                <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} className="hover:bg-muted/40 transition-colors">
                  <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {formatId(order.id)}
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell className="text-sm font-semibold whitespace-nowrap">
                    {formatCurrency(Number(order.totalPrice))}
                  </TableCell>
                  <TableCell>
                    {order.isPaid ? (
                      <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/15 gap-1">
                        <Check className="size-3" />
                        Paid
                      </Badge>
                    ) : (
                      <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/10 gap-1">
                        <X className="size-3" />
                        Not paid
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {order.isDelivered ? (
                      <Badge className="bg-green-500/15 text-green-600 hover:bg-green-500/15 gap-1">
                        <Check className="size-3" />
                        Delivered
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-muted-foreground">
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