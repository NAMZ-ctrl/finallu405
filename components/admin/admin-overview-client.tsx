// app/admin/overview/overview-client.tsx
"use client";

import { useState } from "react";
import { Badge } from "../ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { ShoppingCart, RefreshCcw, Truck, CheckCircle2 } from "lucide-react";
import { TableHeader, TableRow, TableBody, TableCell, Table, TableHead } from "../ui/table";
import Link from "next/link"
interface SummaryData {
  todayOrders: number;
  yesterdayOrders: number;
  thisMonthOrders: number;
  lastMonthOrders: number;
  allTimeSales: number;
  totalOrdersCount: number;
  pendingCount: number;
  processingCount: number;
  deliveredCount: number;
  weeklySales: { label: string; total: number }[];
  monthlySales: { label: string; total: number }[];
  bestSelling: { name: string; qty: number }[];
}

const PIE_COLORS = ["#4ade80", "#3b82f6", "#f97316", "#818cf8"];

function money(n: number) {
  return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
interface SummaryData {
  // ...existing fields...
  recentOrders: {
    id: string;
    customerName: string;
    customerEmail: string;
    totalPrice: number;
    isPaid: boolean;
    status: "PENDING" | "PROCESSING" | "DELIVERED" | "CANCELLED";
    itemCount: number;
    createdAt: Date;
  }[];
}

function formatInvoiceNo(id: string) {
  return `#${id.slice(0, 8).toUpperCase()}`;
}
const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  PROCESSING: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  DELIVERED: "bg-green-500/15 text-green-600 border-green-500/30",
  CANCELLED: "bg-red-500/15 text-red-600 border-red-500/30",
};

export default function OverviewClient({ summary }: { summary: SummaryData }) {
  const [range, setRange] = useState<"weekly" | "monthly">("weekly");
  const chartData =
    range === "weekly" ? summary.weeklySales : summary.monthlySales;

  return (
    <div className="grid gap-6 p-6">
      {/* top stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-emerald-600 text-white border-none">
          <CardContent className="pt-6">
            <p className="text-sm opacity-90">Today Orders</p>
            <p className="text-2xl font-bold mt-1">
              {money(summary.todayOrders)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-orange-500 text-white border-none">
          <CardContent className="pt-6">
            <p className="text-sm opacity-90">Yesterday Orders</p>
            <p className="text-2xl font-bold mt-1">
              {money(summary.yesterdayOrders)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-blue-500 text-white border-none">
          <CardContent className="pt-6">
            <p className="text-sm opacity-90">This Month</p>
            <p className="text-2xl font-bold mt-1">
              {money(summary.thisMonthOrders)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-teal-600 text-white border-none">
          <CardContent className="pt-6">
            <p className="text-sm opacity-90">Last Month</p>
            <p className="text-2xl font-bold mt-1">
              {money(summary.lastMonthOrders)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-700 text-white border-none">
          <CardContent className="pt-6">
            <p className="text-sm opacity-90">All-Time Sales</p>
            <p className="text-2xl font-bold mt-1">
              {money(summary.allTimeSales)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* order status row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="w-11 h-11 rounded-full bg-orange-500/20 flex items-center justify-center">
              <ShoppingCart className="size-5 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-xl font-bold">{summary.totalOrdersCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="w-11 h-11 rounded-full bg-teal-500/20 flex items-center justify-center">
              <RefreshCcw className="size-5 text-teal-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Orders Pending</p>
              <p className="text-xl font-bold">{summary.pendingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="w-11 h-11 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Truck className="size-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Orders Processing</p>
              <p className="text-xl font-bold">{summary.processingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="w-11 h-11 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 className="size-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Orders Delivered</p>
              <p className="text-xl font-bold">{summary.deliveredCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* charts row */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {range === "weekly" ? "Weekly Sales" : "Monthly Sales"}
            </CardTitle>
            <Select
              value={range}
              onValueChange={(v) => setRange(v as "weekly" | "monthly")}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-sm text-muted-foreground">
                No sales data yet for this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="label" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#4ade80"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.bestSelling.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-sm text-muted-foreground">
                No sales data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={summary.bestSelling}
                    dataKey="qty"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={110}
                  >
                    {summary.bestSelling.map((_, index) => (
                      <Cell
                        key={index}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* recent orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <Link
            href="/admin/orders"
            className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-2"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice No</TableHead>
                <TableHead>Order Time</TableHead>
                <TableHead>Customer Name</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.recentOrders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-8"
                  >
                    No orders yet
                  </TableCell>
                </TableRow>
              ) : (
                summary.recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm">
                      {formatInvoiceNo(order.id)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.customerEmail}
                      </div>
                    </TableCell>
                    <TableCell>{money(order.totalPrice)}</TableCell>
                    <TableCell>
                      <Badge
                        className={STATUS_STYLES[order.status]}
                        variant="outline"
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
