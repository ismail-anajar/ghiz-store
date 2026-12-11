"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  ClipboardCheck,
  Search,
  Eye,
  Loader2,
  X,
  Check,
  Truck,
  TrendingUp,
  User,
  MapPin,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/currency";
import { AdminTableSkeleton, SkeletonStatus } from "@/components/skeletons/admin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  id: string;
  nameSnapshot: string;
  priceSnapshot: number;
  quantity: number;
}

interface Order {
  id: string;
  userId: string | null;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  stripePaymentIntentId: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
  items: OrderItem[];
}

const STATUSES = ["ALL", "PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

const statusStyles: Record<string, string> = {
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  PAID: "border-foreground bg-primary text-primary-foreground",
  SHIPPED: "border-foreground bg-primary text-primary-foreground",
  DELIVERED: "border-success/30 bg-success/10 text-success",
  CANCELLED: "border-destructive/30 bg-destructive/10 text-destructive",
  REFUNDED: "border-foreground/30 bg-muted text-muted-foreground",
};

export default function AdminOrdersPage() {
  const { apiFetch, currency } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/v1/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (e) {
      console.error("Fetch admin orders error:", e);
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      const res = await apiFetch("/api/v1/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });

      if (res.ok) {
        await fetchOrders();
        setSelectedOrder((prev) =>
          prev && prev.id === orderId ? { ...prev, status } : prev
        );
        toast.success("Status updated");
      } else {
        const err = await res.json();
        toast.error(err.error?.message || "Failed to update status.");
      }
    } catch {
      toast.error("Network error occurred.");
    } finally {
      setUpdatingId(null);
    }
  };

  const parseIntent = (intentStr: string | null) => {
    if (!intentStr) return { paymentMethod: "COD", shippingAddress: null };
    try {
      const parsed = JSON.parse(intentStr);
      if (parsed && typeof parsed === "object") {
        return {
          paymentMethod: parsed.paymentMethod || "COD",
          shippingAddress: parsed.shippingAddress || null,
        };
      }
    } catch {
      // Keep the default payment method.
    }
    return { paymentMethod: "COD", shippingAddress: null };
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch =
      order.id.toLowerCase().includes(term) ||
      (order.user?.name || "").toLowerCase().includes(term) ||
      (order.user?.email || "").toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">Administration / Orders</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-foreground">
            <ClipboardCheck className="size-6" /> Orders management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review order history, track fulfillment statuses, and process shipping.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-foreground bg-card p-5 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, name, or email…"
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((tab) => (
            <Button
              key={tab}
              type="button"
              variant={statusFilter === tab ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(tab)}
              className="uppercase"
            >
              {tab.toLowerCase()}
            </Button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-foreground bg-card">
        {loading ? (
          <SkeletonStatus label="Retrieving orders…">
            <AdminTableSkeleton columns={6} firstCell="text" />
          </SkeletonStatus>
        ) : filteredOrders.length === 0 ? (
          <div className="py-24 text-center text-sm text-muted-foreground">
            No orders matching your criteria found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-foreground/20 bg-surface/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-6 py-4 font-bold">Order details</th>
                  <th className="px-6 py-4 font-bold">Customer</th>
                  <th className="px-6 py-4 font-bold">Payment</th>
                  <th className="px-6 py-4 font-bold">Total</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/10">
                {filteredOrders.map((order) => {
                  const intent = parseIntent(order.stripePaymentIntentId);
                  return (
                    <tr key={order.id} className="transition-colors hover:bg-primary/10">
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="max-w-[140px] truncate font-mono text-[13px] font-bold">{order.id}</span>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="size-3" />
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold">{order.user?.name || "Guest"}</span>
                          <span className="text-xs text-muted-foreground">
                            {order.user?.email || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">{intent.paymentMethod}</td>
                      <td className="px-6 py-4 font-bold tabular-nums">
                        {formatPrice(Number(order.total), currency)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant="outline"
                          className={statusStyles[order.status] || "border-foreground/30 bg-muted uppercase text-muted-foreground"}
                        >
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye /> View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        {selectedOrder && (
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order {selectedOrder.id}</DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/20 pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Status
                  </span>
                  <Badge
                    variant="outline"
                    className={statusStyles[selectedOrder.status] || "border-foreground/30 bg-muted uppercase text-muted-foreground"}
                  >
                    {selectedOrder.status}
                  </Badge>
                </div>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="size-3.5" />
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                    <User className="size-3.5" /> Customer
                  </h4>
                  <div className="rounded-lg border border-foreground/20 bg-surface/60 p-4 text-sm">
                    <p className="font-bold">{selectedOrder.user?.name || "Guest"}</p>
                    <p className="text-muted-foreground">{selectedOrder.user?.email || "N/A"}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                    <MapPin className="size-3.5" /> Delivery address
                  </h4>
                  <div className="rounded-lg border border-foreground/20 bg-surface/60 p-4 text-sm">
                    {(() => {
                      const addr = parseIntent(selectedOrder.stripePaymentIntentId).shippingAddress;
                      if (!addr) return <p className="italic text-muted-foreground">No address snapshot.</p>;
                      return (
                        <>
                          <p className="font-bold">{addr.line1}</p>
                          {addr.line2 && <p>{addr.line2}</p>}
                          <p>
                            {addr.city}, {addr.state} {addr.postalCode}
                          </p>
                          <p className="text-muted-foreground">{addr.country}</p>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                  <TrendingUp className="size-3.5" /> Items ({selectedOrder.items.length})
                </h4>
                <div className="overflow-hidden rounded-lg border border-foreground/20 text-sm">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-foreground/20 bg-surface/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                        <th className="px-4 py-2 font-bold">Product</th>
                        <th className="px-4 py-2 text-center font-bold">Qty</th>
                        <th className="px-4 py-2 text-right font-bold">Price</th>
                        <th className="px-4 py-2 text-right font-bold">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-foreground/10">
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 font-bold">{item.nameSnapshot}</td>
                          <td className="px-4 py-3 text-center text-muted-foreground">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-right text-muted-foreground">
                            {formatPrice(Number(item.priceSnapshot), currency)}
                          </td>
                          <td className="px-4 py-3 text-right font-bold">
                            {formatPrice(Number(item.priceSnapshot) * item.quantity, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="ml-auto w-full max-w-xs space-y-1.5 border-t border-foreground/20 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(Number(selectedOrder.subtotal), currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatPrice(Number(selectedOrder.tax), currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    {Number(selectedOrder.shipping) === 0
                      ? "Free"
                      : formatPrice(Number(selectedOrder.shipping), currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-foreground/20 pt-2 font-bold">
                  <span>Total</span>
                  <span>{formatPrice(Number(selectedOrder.total), currency)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/20 pt-4">
                <div>
                  {updatingId === selectedOrder.id && (
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" /> Updating…
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(selectedOrder.status === "PENDING" || selectedOrder.status === "PAID") && (
                    <>
                      <Button
                        size="sm"
                        disabled={updatingId !== null}
                        onClick={() => handleUpdateStatus(selectedOrder.id, "SHIPPED")}
                      >
                        <Truck /> Mark as Shipped
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={updatingId !== null}
                        onClick={() => handleUpdateStatus(selectedOrder.id, "CANCELLED")}
                      >
                        <X /> Cancel Order
                      </Button>
                    </>
                  )}
                  {selectedOrder.status === "SHIPPED" && (
                    <Button
                      size="sm"
                      disabled={updatingId !== null}
                      onClick={() => handleUpdateStatus(selectedOrder.id, "DELIVERED")}
                    >
                      <Check /> Mark as Delivered
                    </Button>
                  )}
                  {(selectedOrder.status === "DELIVERED" ||
                    selectedOrder.status === "CANCELLED") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedOrder(null)}
                    >
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
