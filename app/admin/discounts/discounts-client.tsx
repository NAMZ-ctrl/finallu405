// app/admin/discounts/discounts-client.tsx

"use client";

import { useState, useTransition } from "react";
import {
  createDiscountCode,
  updateDiscountCode,
  toggleDiscountCodeActive,
  deleteDiscountCode,
  recalculateDiscountUsage, // Import the new function
} from "@/actions/discount.action";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Loader, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/libs/helper";

type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING";

interface DiscountRow {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  minOrderValue: number | null;
  expiresAt: Date | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

const EMPTY_FORM = {
  code: "",
  type: "PERCENTAGE" as DiscountType,
  value: "",
  minOrderValue: "",
  expiresAt: "",
  maxUses: "",
};

function formatValue(type: DiscountType, value: number) {
  if (type === "PERCENTAGE") return `${value}%`;
  if (type === "FIXED_AMOUNT") return formatCurrency(value);
  return "Free shipping";
}

export default function DiscountsClient({ codes: initialCodes }: { codes: DiscountRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [codes, setCodes] = useState(initialCodes);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (row: DiscountRow) => {
    setEditingId(row.id);
    setForm({
      code: row.code,
      type: row.type,
      value: String(row.value),
      minOrderValue:
        row.minOrderValue !== null ? String(row.minOrderValue) : "",
      expiresAt: row.expiresAt
        ? new Date(row.expiresAt).toISOString().slice(0, 10)
        : "",
      maxUses: row.maxUses !== null ? String(row.maxUses) : "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.code) {
      toast.error("Code is required");
      return;
    }

    if (form.type !== "FREE_SHIPPING" && !form.value) {
      toast.error("Value is required");
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: form.type === "FREE_SHIPPING" ? 0 : Number(form.value),
      minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : null,
      expiresAt: form.expiresAt || null,
      maxUses: form.maxUses ? Number(form.maxUses) : null,
    };

    startTransition(async () => {
      const res = editingId
        ? await updateDiscountCode(editingId, payload)
        : await createDiscountCode(payload);

      if (res.success) {
        toast.success(res.message);
        setDialogOpen(false);
        // Refresh the codes list
        refreshCodes();
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleToggle = (id: string, next: boolean) => {
    startTransition(async () => {
      const res = await toggleDiscountCodeActive(id, next);
      if (res.success) {
        toast.success(res.message);
        refreshCodes();
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleDelete = (id: string) => {
    if (
      !confirm(
        "Delete this code? Existing orders will keep their history.",
      )
    )
      return;
    startTransition(async () => {
      const res = await deleteDiscountCode(id);
      if (res.success) {
        toast.success(res.message);
        refreshCodes();
      } else {
        toast.error(res.message);
      }
    });
  };

  const refreshCodes = async () => {
    // Import the getAllDiscountCodes function
    const { getAllDiscountCodes } = await import("@/actions/discount.action");
    const freshCodes = await getAllDiscountCodes();
    setCodes(freshCodes);
  };

  const handleRecalculateUsage = async () => {
    if (!confirm(
      "This will recalculate usage counts for all discount codes based on paid orders. Continue?"
    )) return;

    setIsRecalculating(true);
    try {
      const result = await recalculateDiscountUsage();
      
      if (result.success) {
        toast.success(result.message);
        // Refresh the codes list to show updated counts
        await refreshCodes();
        
        // Show detailed results if available
        if (result.results && result.results.length > 0) {
          const details = result.results
            .map(r => `${r.code}: ${r.oldCount} → ${r.newCount}`)
            .join("\n");
          toast.info(`Updated:\n${details}`, {
            duration: 5000,
          });
        } else {
          toast.info("All usage counts are already correct");
        }
      } else {
        toast.error(result.message || "Failed to recalculate usage counts");
      }
    } catch (error) {
      console.error("Recalculate error:", error);
      toast.error("An error occurred while recalculating");
    } finally {
      setIsRecalculating(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold">Discount Codes</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={handleRecalculateUsage}
            disabled={isRecalculating}
            className="w-full sm:w-auto"
          >
            {isRecalculating ? (
              <>
                <Loader className="size-4 mr-1.5 animate-spin" />
                Recalculating...
              </>
            ) : (
              <>
                <RefreshCw className="size-4 mr-1.5" />
                Recalculate Usage
              </>
            )}
          </Button>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreate} className="w-full sm:w-auto">
                <Plus className="size-4 mr-1.5" />
                New Code
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Edit code" : "Create discount code"}
                </DialogTitle>
              </DialogHeader>

              <div className="grid gap-4">
                <div className="grid gap-1.5">
                  <label className="text-sm font-medium">Code</label>
                  <input
                    value={form.code}
                    onChange={(e) =>
                      setForm({ ...form, code: e.target.value.toUpperCase() })
                    }
                    placeholder="FAMILIA20"
                    className="border rounded-lg px-3 py-2 text-sm uppercase"
                  />
                </div>

                <div className="grid gap-1.5">
                  <label className="text-sm font-medium">Type</label>
                  <Select
                    value={form.type}
                    onValueChange={(v) =>
                      setForm({ ...form, type: v as DiscountType, value: "" })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                      <SelectItem value="FIXED_AMOUNT">Fixed amount</SelectItem>
                      <SelectItem value="FREE_SHIPPING">Free shipping</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {form.type !== "FREE_SHIPPING" && (
                  <div className="grid gap-1.5">
                    <label className="text-sm font-medium">
                      Value {form.type === "PERCENTAGE" ? "(%)" : "(₦)"}
                    </label>
                    <input
                      type="number"
                      value={form.value}
                      onChange={(e) =>
                        setForm({ ...form, value: e.target.value })
                      }
                      placeholder={form.type === "PERCENTAGE" ? "20" : "2000"}
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1.5">
                    <label className="text-sm font-medium">
                      Min order (optional)
                    </label>
                    <input
                      type="number"
                      value={form.minOrderValue}
                      onChange={(e) =>
                        setForm({ ...form, minOrderValue: e.target.value })
                      }
                      placeholder="₦"
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label className="text-sm font-medium">
                      Max uses (optional)
                    </label>
                    <input
                      type="number"
                      value={form.maxUses}
                      onChange={(e) =>
                        setForm({ ...form, maxUses: e.target.value })
                      }
                      placeholder="Unlimited"
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <label className="text-sm font-medium">
                    Expiry date (optional)
                  </label>
                  <input
                    type="date"
                    value={form.expiresAt}
                    onChange={(e) =>
                      setForm({ ...form, expiresAt: e.target.value })
                    }
                    className="border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? (
                    <Loader className="size-4 animate-spin" />
                  ) : (
                    "Save"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table className="min-w-max">
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {codes.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-10 text-muted-foreground"
                >
                  No discount codes yet.
                </TableCell>
              </TableRow>
            ) : (
              codes.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono font-medium">
                    {row.code}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {row.type.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatValue(row.type, row.value)}</TableCell>
                  <TableCell className="text-sm">
                    {row.usedCount}
                    {row.maxUses !== null ? ` / ${row.maxUses}` : ""}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {row.expiresAt
                      ? new Date(row.expiresAt).toLocaleDateString("en-GB")
                      : "Never"}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={row.isActive}
                      onCheckedChange={(v) => handleToggle(row.id, v)}
                      disabled={isPending}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(row)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(row.id)}
                        disabled={isPending}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}