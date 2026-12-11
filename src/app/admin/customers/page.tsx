"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  ArrowLeftRight,
  Loader2,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AdminTableSkeleton, SkeletonStatus } from "@/components/skeletons/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface Customer {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "CUSTOMER";
  createdAt: string;
}

type ConfirmAction =
  | { type: "role"; customer: Customer }
  | { type: "delete"; customer: Customer }
  | null;

export default function AdminCustomersPage() {
  const { user: currentUser } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/v1/admin/customers")
      .then((res) => (res.ok ? res.json() : Promise.resolve({ customers: [] })))
      .then((data) => {
        if (active) {
          setCustomers(Array.isArray(data.customers) ? data.customers : []);
        }
      })
      .catch((error) => {
        console.error("Error fetching customers:", error);
        if (active) toast.error("Failed to load customers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const runAction = async () => {
    if (!confirmAction) return;
    const { customer, type } = confirmAction;

    if (customer.id === currentUser?.id) {
      toast.error("You cannot modify your own admin account.");
      setConfirmAction(null);
      return;
    }

    setActionId(customer.id);

    try {
      if (type === "role") {
        const nextRole = customer.role === "ADMIN" ? "CUSTOMER" : "ADMIN";
        const res = await fetch(`/api/v1/admin/customers/${customer.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: nextRole }),
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error?.message || "Failed to update role.");
        }

        setCustomers((current) =>
          current.map((item) =>
            item.id === customer.id ? { ...item, role: nextRole } : item
          )
        );
        toast.success(`Role changed to ${nextRole.toLowerCase()}`);
      } else {
        const res = await fetch(`/api/v1/admin/customers/${customer.id}`, {
          method: "DELETE",
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error?.message || "Failed to delete customer.");
        }

        setCustomers((current) => current.filter((item) => item.id !== customer.id));
        toast.success("Customer deleted");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An error occurred.");
    } finally {
      setActionId(null);
      setConfirmAction(null);
    }
  };

  const filtered = customers.filter((customer) => {
    const term = search.toLowerCase();
    return (
      customer.name.toLowerCase().includes(term) ||
      customer.email.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Administration / Customers"
        title="Customers"
        description="Review registered accounts, adjust roles, and remove inactive users."
      />

      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email…"
          className="pl-9"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-foreground bg-card">
        {loading ? (
          <SkeletonStatus label="Loading customer directory…">
            <AdminTableSkeleton columns={4} rows={5} firstCell="avatar" />
          </SkeletonStatus>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-24 text-center text-sm text-muted-foreground">
            <Users className="size-8" />
            No customers match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-foreground/20 bg-surface/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-5 py-3 font-bold">Customer</th>
                  <th className="px-5 py-3 font-bold">Role</th>
                  <th className="px-5 py-3 font-bold">Joined</th>
                  <th className="px-5 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/10">
                {filtered.map((customer) => {
                  const isSelf = customer.id === currentUser?.id;
                  return (
                    <tr key={customer.id} className="transition-colors hover:bg-primary/10">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-xs font-extrabold text-primary-foreground">
                            {customer.name.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold">{customer.name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant="outline"
                          className={customer.role === "ADMIN" ? "uppercase" : "border-foreground/30 bg-muted uppercase text-muted-foreground"}
                        >
                          {customer.role === "ADMIN" ? (
                            <ShieldCheck />
                          ) : (
                            <User />
                          )}
                          {customer.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {new Date(customer.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isSelf || actionId === customer.id}
                            onClick={() =>
                              setConfirmAction({ type: "role", customer })
                            }
                            aria-label={`Change role for ${customer.name}`}
                          >
                            <ArrowLeftRight />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            disabled={isSelf || actionId === customer.id}
                            onClick={() =>
                              setConfirmAction({ type: "delete", customer })
                            }
                            aria-label={`Delete ${customer.name}`}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AlertDialog
        open={!!confirmAction}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === "delete" ? "Delete customer?" : "Change role?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "delete"
                ? `This permanently deletes ${confirmAction.customer.name} and their related account data.`
                : `This will change ${confirmAction?.customer.name}'s role to ${
                    confirmAction?.customer.role === "ADMIN"
                      ? "CUSTOMER"
                      : "ADMIN"
                  }.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="outline" />}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              render={
                <Button
                  variant={confirmAction?.type === "delete" ? "destructive" : "default"}
                  onClick={runAction}
                  disabled={actionId !== null}
                />
              }
            >
              {actionId !== null ? <Loader2 className="animate-spin" /> : null}
              {confirmAction?.type === "delete" ? "Delete" : "Change role"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
