"use client";

import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  FolderTree,
  Loader2,
  Save,
  X,
  Edit2,
  Trash2,
} from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { AdminTableSkeleton, SkeletonStatus } from "@/components/skeletons/admin";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { categorySchema, type CategoryInput } from "@/lib/validations/category";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", slug: "" },
  });

  const fetchCategories = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const url = editingId
        ? `/api/v1/admin/categories/${editingId}`
        : "/api/v1/admin/categories";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(editingId ? "Category updated" : "Category created");
        setEditingId(null);
        reset({ name: "", slug: "" });
        fetchCategories();
      } else {
        toast.error(data.error?.message || "Failed to save category.");
      }
    } catch {
      toast.error("An error occurred while saving.");
    }
  });

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setValue("name", category.name);
    setValue("slug", category.slug);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    reset({ name: "", slug: "" });
  };

  const handleNameChange = (value: string) => {
    const autoSlug = value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    setValue("slug", autoSlug);
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/v1/admin/categories/${deleteId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Category deleted");
        fetchCategories();
      } else {
        toast.error(data.error?.message || "Failed to delete category.");
      }
    } catch {
      toast.error("An error occurred while deleting.");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="eyebrow">Catalog / Categories</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">
          Manage categories
        </h1>
        <p className="text-sm text-muted-foreground">
          Create and modify departments for product categorization.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-foreground bg-card p-5">
          <h2 className="mb-4 border-b border-foreground/20 pb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            {editingId ? "Edit Category" : "Create Category"}
          </h2>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="cat-name">Category Name</FieldLabel>
              <Input
                id="cat-name"
                placeholder="e.g. Smart Home"
                aria-invalid={!!errors.name}
                {...register("name", {
                  onChange: (e) => handleNameChange(e.target.value),
                })}
              />
              <FieldError>{errors.name?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.slug}>
              <FieldLabel htmlFor="cat-slug">Category Slug</FieldLabel>
              <Input
                id="cat-slug"
                placeholder="e.g. smart-home"
                className="font-mono"
                aria-invalid={!!errors.slug}
                {...register("slug")}
              />
              <FieldError>{errors.slug?.message}</FieldError>
            </Field>

            <div className="flex gap-2 pt-1">
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Save />
                )}
                {editingId ? "Update" : "Create"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  size="icon"
                  aria-label="Cancel edit"
                >
                  <X />
                </Button>
              )}
            </div>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl border border-foreground bg-card md:col-span-2">
          {loading ? (
            <SkeletonStatus label="Loading categories…">
              <AdminTableSkeleton columns={3} rows={6} firstCell="text" />
            </SkeletonStatus>
          ) : categories.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-foreground/20 bg-surface/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="px-5 py-3 font-bold">Department name</th>
                    <th className="px-5 py-3 font-bold">Slug</th>
                    <th className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-foreground/10">
                  {categories.map((category) => (
                    <tr key={category.id} className="transition-colors hover:bg-primary/10">
                      <td className="flex items-center gap-2 px-5 py-3.5 font-bold">
                        <FolderTree className="size-4 text-muted-foreground" />
                        {category.name}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-muted-foreground">
                        {category.slug}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleEdit(category)}
                            aria-label={`Edit ${category.name}`}
                          >
                            <Edit2 />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleteId(category.id)}
                            aria-label={`Delete ${category.name}`}
                            className="text-destructive hover:text-destructive"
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
          ) : (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No categories created yet. Use the form to make your first department.
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Deleting a category will fail if it still contains products.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="outline" />}>Cancel</AlertDialogCancel>
            <AlertDialogAction render={<Button variant="destructive" onClick={handleDelete} />}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
