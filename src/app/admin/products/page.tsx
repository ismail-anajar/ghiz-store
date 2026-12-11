"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/currency";
import {
  Edit2,
  Eye,
  EyeOff,
  Package,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AdminTableSkeleton, SkeletonStatus } from "@/components/skeletons/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface AdminProduct {
  id: string;
  name: string;
  brand: string | null;
  images: string | null;
  price: string | number;
  compareAtPrice: string | number | null;
  stock: string | number;
  isActive: boolean;
  isFeatured: boolean;
  featuredRank: number;
  category?: { name: string } | null;
}

function firstImageUrl(value: string | null) {
  if (!value) return "/images/placeholder.jpg";

  try {
    const parsed = JSON.parse(value);
    const first = Array.isArray(parsed) ? parsed[0] : null;
    if (typeof first === "string" && first) return first;
    if (first && typeof first === "object" && "url" in first) {
      return String((first as { url?: string }).url || "/images/placeholder.jpg");
    }
  } catch {
    // Fall back to the placeholder.
  }

  return "/images/placeholder.jpg";
}

export default function AdminProductsPage() {
  const { currency } = useAuth();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/admin/products?limit=100");
      if (!res.ok) throw new Error("Failed to fetch products.");
      const data = await res.json();
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      const res = await fetch(`/api/v1/admin/products/${deletingId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || "Failed to delete product.");
      }

      setProducts((current) => current.filter((item) => item.id !== deletingId));
      toast.success("Product deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase();
    return (
      product.name.toLowerCase().includes(term) ||
      (product.brand || "").toLowerCase().includes(term) ||
      (product.category?.name || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Catalog / Products"
        title="Products"
        description="Add, edit, and archive items in your storefront catalog."
        actions={
          <Button
            render={<Link href="/admin/products/new" />}
            nativeButton={false}
            size="sm"
          >
            <Plus /> Add product
          </Button>
        }
      />

      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, brand, or category…"
          className="pl-9"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-foreground bg-card">
        {loading ? (
          <SkeletonStatus label="Loading catalog…">
            <AdminTableSkeleton columns={6} firstCell="thumb" />
          </SkeletonStatus>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-24 text-center text-sm text-muted-foreground">
            <Package className="size-8" />
            No products match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-foreground/20 bg-surface/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-5 py-3 font-bold">Product</th>
                  <th className="px-5 py-3 font-bold">Category</th>
                  <th className="px-5 py-3 font-bold">Price</th>
                  <th className="px-5 py-3 font-bold">Stock</th>
                  <th className="px-5 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/10">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-primary/10">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="size-11 shrink-0 overflow-hidden rounded-md border border-foreground/30 bg-surface">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={firstImageUrl(product.images)}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-bold">{product.name}</p>
                            {product.isFeatured && (
                              <Badge
                                variant="outline"
                                className="shrink-0 border-foreground bg-primary text-primary-foreground"
                                title={`Featured rank ${product.featuredRank}`}
                              >
                                <Star /> Featured
                              </Badge>
                            )}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {product.brand || "No brand"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {product.category?.name || "Uncategorized"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold tabular-nums">
                          {formatPrice(Number(product.price), currency)}
                        </span>
                        {product.compareAtPrice ? (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(Number(product.compareAtPrice), currency)}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-5 py-4 tabular-nums">{Number(product.stock)}</td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={
                          product.isActive
                            ? "border-foreground bg-primary text-primary-foreground uppercase"
                            : "border-foreground/30 bg-muted text-muted-foreground uppercase"
                        }
                      >
                        {product.isActive ? <Eye /> : <EyeOff />}
                        {product.isActive ? "Active" : "Archived"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          render={<Link href={`/admin/products/${product.id}`} />}
                          nativeButton={false}
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit2 />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeletingId(product.id)}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AlertDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the product and its variants. Orders that
              reference it will be preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="outline" />}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              render={<Button variant="destructive" onClick={handleDelete} />}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
