"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { GripVertical, Save, Loader } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatId } from "@/libs/helper";
import DeleteProductButton from "./delete-product-button";
import { updateProductOrder } from "@/actions/products.actions";
import { toast } from "sonner";

interface ProductRow {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
}

function SortableRow({ product }: { product: ProductRow }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.id });

  const isOutOfStock = product.stock === 0;

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "bg-muted opacity-70 relative z-10" : ""}
    >
      <TableCell className="w-8">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none"
        >
          <GripVertical className="size-4" />
        </button>
      </TableCell>
      <TableCell className="font-mono text-muted-foreground text-xs">
        {formatId(product.id)}
      </TableCell>
      <TableCell className="font-medium">{product.name}</TableCell>
      <TableCell>{formatCurrency(product.price)}</TableCell>
      <TableCell>{product.category}</TableCell>
      <TableCell>
        <span className={isOutOfStock ? "text-destructive font-medium" : ""}>
          {product.stock}
        </span>
      </TableCell>
      <TableCell>
        <Badge
          className={
            isOutOfStock
              ? "bg-destructive/15 text-destructive hover:bg-destructive/15"
              : "bg-green-500/15 text-green-600 hover:bg-green-500/15"
          }
        >
          {isOutOfStock ? "Out of stock" : "Selling"}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/admin/products/${product.id}`}>Edit</Link>
          </Button>
          <DeleteProductButton
            productId={product.id}
            productName={product.name}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function DraggableProductsTable({
  initialProducts,
}: {
  initialProducts: ProductRow[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setProducts((items) => {
      const oldIndex = items.findIndex((p) => p.id === active.id);
      const newIndex = items.findIndex((p) => p.id === over.id);
      return arrayMove(items, oldIndex, newIndex);
    });
    setIsDirty(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    const res = await updateProductOrder(products.map((p) => p.id));
    setIsSaving(false);
    if (res.success) {
      toast.success(res.message);
      setIsDirty(false);
    } else {
      toast.error(res.message);
    }
  };

  return (
    // DndContext wraps everything but sits OUTSIDE the table
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-3">
        {isDirty && (
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-2.5">
            <p className="text-sm text-muted-foreground">
              You&apos;ve changed the product arrangement.
            </p>
            <Button size="sm" onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <Loader className="size-3.5 animate-spin" />
              ) : (
                <>
                  <Save className="size-3.5 mr-1.5" />
                  Save arrangement
                </>
              )}
            </Button>
          </div>
        )}

        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8" />
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            {/* SortableContext can wrap TableBody since it renders no DOM node */}
            <SortableContext
              items={products.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              <TableBody>
                {products.map((product) => (
                  <SortableRow key={product.id} product={product} />
                ))}
                {products.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-10 text-muted-foreground"
                    >
                      No products found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </SortableContext>
          </Table>
        </div>
      </div>
    </DndContext>
  );
}