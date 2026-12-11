import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  FolderTree,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  PAID: "border-foreground bg-primary text-primary-foreground",
  SHIPPED: "border-foreground bg-primary text-primary-foreground",
  DELIVERED: "border-success/30 bg-success/10 text-success",
  CANCELLED: "border-destructive/30 bg-destructive/10 text-destructive",
  REFUNDED: "border-foreground/30 bg-muted text-muted-foreground",
};

function productImage(images: unknown) {
  try {
    const parsed = typeof images === "string" ? JSON.parse(images) : images;
    if (Array.isArray(parsed) && parsed.length > 0) return String(parsed[0]);
  } catch {
    // Ignore malformed image data.
  }
  return "";
}

export default async function AdminDashboardPage() {
  const settings = await getSettings();
  const currency = settings.currencyCode || "USD";

  const [
    totalRevenueResult,
    totalOrders,
    activeProducts,
    totalCustomers,
    recentOrders,
    recentProducts,
    lowStockProducts,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { total: true },
    }),
    prisma.order.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { email: true, name: true } } },
    }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { category: { select: { name: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      take: 5,
      select: { id: true, name: true, stock: true, slug: true },
    }),
  ]);

  const totalRevenue = totalRevenueResult._sum.total?.toNumber() || 0;

  const stats = [
    {
      name: "Revenue",
      value: formatPrice(totalRevenue, currency),
      hint: "Paid, shipped, and delivered orders",
      icon: Wallet,
    },
    {
      name: "Orders",
      value: totalOrders.toString(),
      hint: "All time",
      icon: ShoppingBag,
    },
    {
      name: "Active products",
      value: activeProducts.toString(),
      hint: "Visible in the catalog",
      icon: Package,
    },
    {
      name: "Customers",
      value: totalCustomers.toString(),
      hint: "Registered accounts",
      icon: Users,
    },
  ];

  const quickActions = [
    { name: "Add a product", href: "/admin/products/new", icon: Plus },
    { name: "Review orders", href: "/admin/orders", icon: ClipboardCheck },
    { name: "Manage categories", href: "/admin/categories", icon: FolderTree },
    { name: "Edit site settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-1.5 text-h2 font-extrabold tracking-tight">
            Store dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A live snapshot of sales, inventory, and recent activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            render={<Link href="/admin/products/new" />}
            nativeButton={false}
            size="sm"
          >
            <Plus /> New product
          </Button>
          <Button
            render={<Link href="/" />}
            nativeButton={false}
            variant="outline"
            size="sm"
          >
            View store <ArrowUpRight />
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <section
              key={stat.name}
              className="rounded-xl shadow-yellow-sm border border-foreground bg-card p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {stat.name}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                  <Icon className="size-4.5" />
                </span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{stat.hint}</p>
            </section>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent orders */}
        <section className="overflow-hidden rounded-xl border border-foreground bg-card xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-foreground/20 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold">Recent orders</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                The latest activity in the store.
              </p>
            </div>
            <Button
              render={<Link href="/admin/orders" />}
              nativeButton={false}
              variant="ghost"
              size="sm"
            >
              View all <ArrowRight />
            </Button>
          </div>

          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-foreground/20 bg-surface/60 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="px-5 py-2.5 font-bold">Customer</th>
                    <th className="px-5 py-2.5 font-bold">Status</th>
                    <th className="px-5 py-2.5 font-bold">Total</th>
                    <th className="px-5 py-2.5 text-right font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-foreground/10">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-primary/10"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-bold">
                          {order.user?.name || "Guest user"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {order.user?.email || "No email"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-sm text-[10px] font-bold uppercase tracking-[0.08em] capitalize",
                            statusStyles[order.status] ||
                              "border-foreground/30 bg-muted text-muted-foreground",
                          )}
                        >
                          {order.status.toLowerCase()}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 font-bold tabular-nums">
                        {formatPrice(Number(order.total), currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <ShoppingBag className="size-6 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">No orders yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Orders will appear here as customers check out.
              </p>
            </div>
          )}
        </section>

        {/* Side column */}
        <div className="space-y-6">
          <section className="rounded-xl border border-foreground bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <AlertTriangle className="size-4 text-warning" /> Inventory
                alerts
              </h2>
              <Badge variant="secondary" className="text-[10px]">
                {lowStockProducts.length}
              </Badge>
            </div>

            {lowStockProducts.length > 0 ? (
              <ul className="mt-3 divide-y">
                {lowStockProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="line-clamp-1 text-sm font-medium hover:text-link"
                    >
                      {product.name}
                    </Link>
                    <span
                      className={cn(
                        "shrink-0 text-xs font-medium tabular-nums",
                        product.stock === 0
                          ? "text-destructive"
                          : "text-warning",
                      )}
                    >
                      {product.stock === 0 ? "Out" : `${product.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-success/5 px-3 py-2.5 text-xs text-success">
                <CheckCircle2 className="size-4" /> All products are well
                stocked.
              </div>
            )}

            <Button
              render={<Link href="/admin/products" />}
              nativeButton={false}
              variant="outline"
              size="sm"
              className="mt-4 w-full"
            >
              Manage inventory
            </Button>
          </section>

          <section className="rounded-xl border border-foreground bg-card p-5">
            <h2 className="text-sm font-bold">Quick actions</h2>
            <div className="mt-3 flex flex-col gap-1">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <Icon className="size-4" />
                    {action.name}
                    <ArrowUpRight className="ml-auto size-3.5 opacity-40" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Recently added products */}
      <section className="overflow-hidden rounded-xl border border-foreground bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-foreground/20 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold">Recently added products</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              The newest items in your catalog.
            </p>
          </div>
          <Button
            render={<Link href="/admin/products" />}
            nativeButton={false}
            variant="ghost"
            size="sm"
          >
            All products <ArrowRight />
          </Button>
        </div>

        {recentProducts.length > 0 ? (
          <ul className="divide-y divide-foreground/10">
            {recentProducts.map((product) => {
              const image = productImage(product.images);
              return (
                <li
                  key={product.id}
                  className="flex flex-wrap items-center gap-4 px-5 py-3.5 transition-colors hover:bg-primary/10"
                >
                  <div className="size-11 shrink-0 overflow-hidden rounded-md border border-foreground/30 bg-surface">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-muted-foreground">
                        <Package className="size-4" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="line-clamp-1 text-sm font-bold hover:text-link"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {product.category?.name || "Uncategorized"}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-bold tabular-nums">
                      {formatPrice(Number(product.price), currency)}
                    </span>
                    <span
                      className={cn(
                        "w-20 text-right text-xs font-bold",
                        product.stock > 0 ? "text-success" : "text-destructive",
                      )}
                    >
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <LayoutDashboard className="size-6 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">No products yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Add your first product to start building the catalog.
            </p>
            <Button
              render={<Link href="/admin/products/new" />}
              nativeButton={false}
              size="sm"
              className="mt-4"
            >
              <Plus /> Add product
            </Button>
          </div>
        )}
      </section>

      <Separator />
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <TrendingUp className="size-3.5" /> Revenue excludes pending, cancelled,
        and refunded orders.
      </p>
    </div>
  );
}
