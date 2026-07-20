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
import { ShoppingCart, RefreshCcw, Truck, CheckCircle2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { TableHeader, TableRow, TableBody, TableCell, Table, TableHead } from "../ui/table";
import Link from "next/link";
import { useCurrency } from "@/context/currency-context";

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
  recentOrders: {
    id: string;
    customerEmail: string;
    totalPrice: number;
    isPaid: boolean;
    status: "PENDING" | "PROCESSING" | "DELIVERED" | "CANCELLED";
    itemCount: number;
    createdAt: Date;
  }[];
}

// Palette pulled off the ledger idea rather than a default chart theme —
// deep ink/emerald/amber/slate instead of stock red/green/blue/purple.
const PIE_COLORS = ["#0B6B4F", "#B7791F", "#4C5C77", "#9A9A8F"];
const LINE_COLOR = "#0B6B4F";

function formatInvoiceNo(id: string) {
  return `#${id.slice(0, 8).toUpperCase()}`;
}

function pctChange(curr: number, prev: number) {
  if (prev === 0) return curr === 0 ? 0 : 100;
  return ((curr - prev) / prev) * 100;
}

function Delta({ value }: { value: number }) {
  const isUp = value >= 0;
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
        isUp ? "text-emerald-700" : "text-rose-700"
      }`}
    >
      <Icon className="size-3" />
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-500/10 text-amber-700 border-amber-500/25",
  PROCESSING: "bg-slate-500/10 text-slate-700 border-slate-500/25",
  DELIVERED: "bg-emerald-600/10 text-emerald-700 border-emerald-600/25",
  CANCELLED: "bg-rose-600/10 text-rose-700 border-rose-600/25",
};

const STATUS_DOT: Record<string, string> = {
  PENDING: "bg-amber-500",
  PROCESSING: "bg-slate-500",
  DELIVERED: "bg-emerald-600",
  CANCELLED: "bg-rose-600",
};

export default function OverviewClient({ summary }: { summary: SummaryData }) {
  const { money } = useCurrency();
  const [range, setRange] = useState<"weekly" | "monthly">("weekly");
  const chartData =
    range === "weekly" ? summary.weeklySales : summary.monthlySales;

  const todayVsYesterday = pctChange(summary.todayOrders, summary.yesterdayOrders);
  const monthVsLastMonth = pctChange(summary.thisMonthOrders, summary.lastMonthOrders);

  return (
    <div className="grid gap-6 p-6 bg-[#FAFAF8]">
      {/* Ledger panel — sales figures + order status in one bordered sheet,
          divided by hairlines like a receipt, instead of five separate cards */}
      <div className="rounded-lg border border-[#E4E4DF] bg-white overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 divide-x-0 md:divide-x divide-[#E4E4DF]">
          {/* All-time sales is the one bold move: dark cell as the ledger's "grand total" */}
          <div className="col-span-2 md:col-span-1 bg-[#14171F] text-white p-5 flex flex-col justify-center">
            <p className="text-[11px] uppercase tracking-[0.14em] text-white/60">
              All-Time Sales
            </p>
            <p className="text-2xl font-mono tabular-nums font-semibold mt-1">
              {money(summary.allTimeSales)}
            </p>
          </div>

          <div className="p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
              Today
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-xl font-mono tabular-nums font-semibold text-[#14171F]">
                {money(summary.todayOrders)}
              </p>
              <Delta value={todayVsYesterday} />
            </div>
          </div>

          <div className="p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
              Yesterday
            </p>
            <p className="text-xl font-mono tabular-nums font-semibold text-[#14171F] mt-1">
              {money(summary.yesterdayOrders)}
            </p>
          </div>

          <div className="p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
              This Month
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-xl font-mono tabular-nums font-semibold text-[#14171F]">
                {money(summary.thisMonthOrders)}
              </p>
              <Delta value={monthVsLastMonth} />
            </div>
          </div>

          <div className="p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
              Last Month
            </p>
            <p className="text-xl font-mono tabular-nums font-semibold text-[#14171F] mt-1">
              {money(summary.lastMonthOrders)}
            </p>
          </div>
        </div>

        {/* Order status — same panel, second row, monochrome icons with a status dot
            instead of four separate cards with colored circle backgrounds */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x-0 md:divide-x divide-[#E4E4DF] border-t border-[#E4E4DF]">
          <div className="p-5 flex items-center gap-3">
            <ShoppingCart className="size-4 text-[#6B7280]" strokeWidth={1.75} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
                Total Orders
              </p>
              <p className="text-lg font-mono tabular-nums font-semibold text-[#14171F]">
                {summary.totalOrdersCount}
              </p>
            </div>
          </div>
          <div className="p-5 flex items-center gap-3">
            <RefreshCcw className="size-4 text-[#6B7280]" strokeWidth={1.75} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280] flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${STATUS_DOT.PENDING}`} />
                Pending
              </p>
              <p className="text-lg font-mono tabular-nums font-semibold text-[#14171F]">
                {summary.pendingCount}
              </p>
            </div>
          </div>
          <div className="p-5 flex items-center gap-3">
            <Truck className="size-4 text-[#6B7280]" strokeWidth={1.75} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280] flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${STATUS_DOT.PROCESSING}`} />
                Processing
              </p>
              <p className="text-lg font-mono tabular-nums font-semibold text-[#14171F]">
                {summary.processingCount}
              </p>
            </div>
          </div>
          <div className="p-5 flex items-center gap-3">
            <CheckCircle2 className="size-4 text-[#6B7280]" strokeWidth={1.75} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280] flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${STATUS_DOT.DELIVERED}`} />
                Delivered
              </p>
              <p className="text-lg font-mono tabular-nums font-semibold text-[#14171F]">
                {summary.deliveredCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* charts row */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-[#E4E4DF]">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
                Performance
              </p>
              <CardTitle className="text-[#14171F]">
                {range === "weekly" ? "Weekly Sales" : "Monthly Sales"}
              </CardTitle>
            </div>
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
              <div className="h-80 flex items-center justify-center text-sm text-[#6B7280]">
                No sales data yet for this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4DF" opacity={0.7} />
                  <XAxis dataKey="label" fontSize={12} stroke="#6B7280" />
                  <YAxis
                    fontSize={11}
                    stroke="#6B7280"
                    tickFormatter={(v) => money(Number(v))}
                  />
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke={LINE_COLOR}
                    strokeWidth={2}
                    dot={{ r: 3.5, fill: LINE_COLOR }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#E4E4DF]">
          <CardHeader>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
              Catalog
            </p>
            <CardTitle className="text-[#14171F]">Best Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.bestSelling.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-sm text-[#6B7280]">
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
      <Card className="border-[#E4E4DF]">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
              Orders
            </p>
            <CardTitle className="text-[#14171F]">Recent Orders</CardTitle>
          </div>
          <Link
            href="/admin/orders"
            className="text-sm text-[#6B7280] hover:text-[#14171F] underline underline-offset-2"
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
                <TableHead>Customer Email</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.recentOrders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-[#6B7280] py-8"
                  >
                    No orders yet
                  </TableCell>
                </TableRow>
              ) : (
                summary.recentOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-[#FAFAF8]">
                    <TableCell className="font-mono text-sm text-[#14171F]">
                      {formatInvoiceNo(order.id)}
                    </TableCell>
                    <TableCell className="text-sm text-[#6B7280]">
                      {new Date(order.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className="text-sm">{order.customerEmail}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums font-medium text-[#14171F]">
                      {money(order.totalPrice)}
                    </TableCell>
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