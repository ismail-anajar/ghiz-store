"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ClipboardCheck,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminAuthSkeleton } from "@/components/skeletons/admin";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const navGroups = [
  {
    label: "Overview",
    links: [{ name: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Manage",
    links: [
      { name: "Orders", href: "/admin/orders", icon: ClipboardCheck },
      { name: "Products", href: "/admin/products", icon: ShoppingBag },
      { name: "Categories", href: "/admin/categories", icon: FolderTree },
      { name: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    label: "Configuration",
    links: [{ name: "Site settings", href: "/admin/settings", icon: Settings }],
  },
];

function getPageTitle(pathname: string) {
  if (pathname === "/admin") return "Dashboard";
  if (pathname === "/admin/products/new") return "New product";
  if (pathname.startsWith("/admin/products/")) return "Edit product";
  if (pathname === "/admin/products") return "Products";
  if (pathname === "/admin/orders") return "Orders";
  if (pathname === "/admin/categories") return "Categories";
  if (pathname === "/admin/customers") return "Customers";
  if (pathname === "/admin/settings") return "Site settings";
  return "Admin";
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== "ADMIN") {
    return <AdminAuthSkeleton />;
  }

  const pageTitle = getPageTitle(pathname);

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="border-r-2 border-foreground">
        <SidebarHeader className="border-b border-foreground/20">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                render={<Link href="/admin" />}
                className="hover:bg-transparent active:bg-transparent"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground shadow-brutal-sm">
                  <ShieldCheck className="size-4.5" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-extrabold">Admin console</span>
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {user.name}
                  </span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {navGroups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.links.map((link) => {
                    const Icon = link.icon;
                    const active =
                      link.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === link.href || pathname.startsWith(`${link.href}/`);

                    return (
                      <SidebarMenuItem key={link.href}>
                        <SidebarMenuButton
                          render={<Link href={link.href} />}
                          isActive={active}
                          tooltip={link.name}
                          className={cn(
                            active &&
                              "border-foreground bg-primary font-bold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground data-active:border-foreground data-active:bg-primary data-active:text-primary-foreground"
                          )}
                        >
                          <Icon />
                          <span>{link.name}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter className="border-t border-foreground/20">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<Link href="/" />} tooltip="View storefront">
                <Store />
                <span>View storefront</span>
                <ArrowUpRight className="ml-auto size-3.5 opacity-50" />
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Sign out"
                onClick={() => logout()}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut />
                <span>Sign out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b-2 border-foreground bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{pageTitle}</p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
              <span className="size-1.5 rounded-full bg-success" /> Store online
            </span>
            <Button
              render={<Link href="/" />} nativeButton={false}
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
            >
              View store <ArrowUpRight />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="sm:hidden"
              render={<Link href="/" aria-label="View storefront" />} nativeButton={false}
            >
              <Store />
            </Button>
          </div>
        </header>

        <div className="flex-1 bg-surface/60 p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
