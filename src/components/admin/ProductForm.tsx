"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { ProductFormFieldsSkeleton, SkeletonStatus } from "@/components/skeletons/admin";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
  productSchema,
  type ProductInput,
} from "@/lib/validations/product";

interface Category {
  id: string;
  name: string;
}

interface ApiVariant {
  id: string;
  name: string;
  sku: string;
  priceDelta: string | number;
  stock: string | number;
}

interface ApiProduct {
  name: string;
  slug: string;
  brand: string | null;
  categoryId: string;
  description: string | null;
  price: string | number;
  compareAtPrice: string | number | null;
  stock: string | number;
  isActive: boolean;
  isFeatured: boolean;
  featuredRank: number;
  images: string | null;
  variants: ApiVariant[];
}

interface ProductFormProps {
  productId?: string;
}

const emptyProduct: ProductInput = {
  name: "",
  slug: "",
  brand: "",
  categoryId: "",
  description: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  isActive: true,
  isFeatured: false,
  featuredRank: "0",
  images: [{ url: "" }],
  variants: [],
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseImages(value: string | null) {
  if (!value) return [{ url: "" }];

  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length === 0) return [{ url: "" }];

    return parsed.map((entry) =>
      typeof entry === "string" ? { url: entry } : { url: String(entry?.url || "") }
    );
  } catch {
    return [{ url: "" }];
  }
}

export default function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(productId);
  const slugTouched = useRef(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProduct, setLoadingProduct] = useState(isEdit);
  const [uploading, setUploading] = useState<Record<number, boolean>>({});

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyProduct,
    mode: "onBlur",
  });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({ control, name: "images" });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: "variants" });

  useEffect(() => {
    let active = true;

    fetch("/api/v1/categories")
      .then((res) => (res.ok ? res.json() : Promise.resolve({ categories: [] })))
      .then((data) => {
        if (!active) return;
        const nextCategories = Array.isArray(data.categories) ? data.categories : [];
        setCategories(nextCategories);

        if (!isEdit && nextCategories.length > 0 && !getValues("categoryId")) {
          setValue("categoryId", nextCategories[0].id);
        }
      })
      .catch((error) => {
        console.error("Error fetching categories:", error);
        if (active) toast.error("Failed to load categories.");
      })
      .finally(() => {
        if (active) setLoadingCategories(false);
      });

    return () => {
      active = false;
    };
  }, [getValues, isEdit, setValue]);

  useEffect(() => {
    if (!productId) return;
    let active = true;

    fetch(`/api/v1/admin/products/${productId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error?.message || "Failed to load product.");
        }
        return data.product as ApiProduct;
      })
      .then((product) => {
        if (!active) return;

        reset({
          name: product.name,
          slug: product.slug,
          brand: product.brand || "",
          categoryId: product.categoryId,
          description: product.description || "",
          price: String(Number(product.price)),
          compareAtPrice: product.compareAtPrice
            ? String(Number(product.compareAtPrice))
            : "",
          stock: String(Number(product.stock) || 0),
          isActive: Boolean(product.isActive),
          isFeatured: Boolean(product.isFeatured),
          featuredRank: String(product.featuredRank ?? 0),
          images: parseImages(product.images),
          variants: (product.variants || []).map((variant) => ({
            variantId: variant.id,
            name: variant.name,
            sku: variant.sku,
            priceDelta: String(Number(variant.priceDelta)),
            stock: String(Number(variant.stock) || 0),
          })),
        });
        slugTouched.current = true;
      })
      .catch((error) => {
        if (!active) return;
        toast.error(error instanceof Error ? error.message : "Failed to load product.");
        router.push("/admin/products");
      })
      .finally(() => {
        if (active) setLoadingProduct(false);
      });

    return () => {
      active = false;
    };
  }, [productId, reset, router]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading((current) => ({ ...current, [index]: true }));
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/v1/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error(data.error?.message || "Failed to upload image.");
      }

      setValue(`images.${index}.url`, data.url, {
        shouldDirty: true,
        shouldValidate: true,
      });
      event.target.value = "";
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading((current) => ({ ...current, [index]: false }));
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    const imageUrls = values.images
      .map((image) => image.url.trim())
      .filter(Boolean);

    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      brand: values.brand.trim() || null,
      categoryId: values.categoryId,
      description: values.description.trim(),
      price: Number(values.price),
      compareAtPrice: values.compareAtPrice.trim()
        ? Number(values.compareAtPrice)
        : null,
      stock: Number.parseInt(values.stock, 10) || 0,
      isActive: values.isActive,
      isFeatured: values.isFeatured,
      featuredRank: Number.parseInt(values.featuredRank, 10) || 0,
      images: imageUrls,
      variants: values.variants.map((variant) => ({
        ...(variant.variantId ? { id: variant.variantId } : {}),
        name: variant.name.trim(),
        sku: variant.sku.trim(),
        priceDelta: Number(variant.priceDelta) || 0,
        stock: Number.parseInt(variant.stock, 10) || 0,
      })),
    };

    try {
      const res = await fetch(
        isEdit ? `/api/v1/admin/products/${productId}` : "/api/v1/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || "Failed to save product.");
      }

      toast.success(isEdit ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save product.");
    }
  });

  const loading = loadingCategories || loadingProduct;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <AdminPageHeader
        eyebrow={isEdit ? "Catalog / Edit product" : "Catalog / New product"}
        title={isEdit ? "Edit product" : "Add a new product"}
        description={
          isEdit
            ? "Update product details, pricing, media, and variants."
            : "Create a storefront listing with pricing, media, and optional variants."
        }
        actions={
          <Button
            render={<Link href="/admin/products" />}
            nativeButton={false}
            variant="outline"
            size="sm"
          >
            <ArrowLeft /> Back to products
          </Button>
        }
      />

      {loading ? (
        <SkeletonStatus label="Loading product details…">
          <ProductFormFieldsSkeleton />
        </SkeletonStatus>
      ) : (
        <form onSubmit={onSubmit} className="space-y-6" noValidate>
          <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
            <div>
              <h2 className="text-base font-extrabold">Product details</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The public-facing name, URL, and categorization.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="product-name">Product name *</FieldLabel>
                <Input
                  id="product-name"
                  placeholder="e.g. Everyday Backpack"
                  aria-invalid={!!errors.name}
                  {...register("name", {
                    onChange: (event) => {
                      if (!isEdit && !slugTouched.current) {
                        setValue("slug", slugify(event.target.value));
                      }
                    },
                  })}
                />
                <FieldError>{errors.name?.message}</FieldError>
              </Field>

              <Field data-invalid={!!errors.slug}>
                <FieldLabel htmlFor="product-slug">URL slug *</FieldLabel>
                <Input
                  id="product-slug"
                  className="font-mono"
                  placeholder="everyday-backpack"
                  aria-invalid={!!errors.slug}
                  {...register("slug", {
                    onBlur: () => {
                      slugTouched.current = true;
                    },
                  })}
                />
                <FieldError>{errors.slug?.message}</FieldError>
              </Field>

              <Field data-invalid={!!errors.brand}>
                <FieldLabel htmlFor="product-brand">Brand</FieldLabel>
                <Input
                  id="product-brand"
                  placeholder="e.g. Northline"
                  aria-invalid={!!errors.brand}
                  {...register("brand")}
                />
                <FieldError>{errors.brand?.message}</FieldError>
              </Field>

              <Field data-invalid={!!errors.categoryId}>
                <FieldLabel htmlFor="product-category">Category *</FieldLabel>
                <select
                  id="product-category"
                  className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-invalid={!!errors.categoryId}
                  {...register("categoryId")}
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <FieldError>{errors.categoryId?.message}</FieldError>
              </Field>
            </div>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="product-description">Description</FieldLabel>
              <Textarea
                id="product-description"
                rows={5}
                placeholder="Features, materials, sizing, and other product details…"
                aria-invalid={!!errors.description}
                {...register("description")}
              />
              <FieldError>{errors.description?.message}</FieldError>
            </Field>
          </section>

          <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
            <div>
              <h2 className="text-base font-extrabold">Pricing &amp; inventory</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Base price and stock level for the default product configuration.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field data-invalid={!!errors.price}>
                <FieldLabel htmlFor="product-price">Price *</FieldLabel>
                <Input
                  id="product-price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  aria-invalid={!!errors.price}
                  {...register("price")}
                />
                <FieldError>{errors.price?.message}</FieldError>
              </Field>

              <Field data-invalid={!!errors.compareAtPrice}>
                <FieldLabel htmlFor="product-compare-price">Compare-at price</FieldLabel>
                <Input
                  id="product-compare-price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  aria-invalid={!!errors.compareAtPrice}
                  {...register("compareAtPrice")}
                />
                <FieldError>{errors.compareAtPrice?.message}</FieldError>
              </Field>

              <Field data-invalid={!!errors.stock}>
                <FieldLabel htmlFor="product-stock">Stock quantity *</FieldLabel>
                <Input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  aria-invalid={!!errors.stock}
                  {...register("stock")}
                />
                <FieldError>{errors.stock?.message}</FieldError>
              </Field>
            </div>

            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <Field orientation="horizontal">
                  <Checkbox
                    id="product-active"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked)}
                  />
                  <FieldLabel htmlFor="product-active" className="font-normal">
                    Publish this product on the storefront
                  </FieldLabel>
                </Field>
              )}
            />
          </section>

          <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
            <div>
              <h2 className="text-base font-extrabold">Homepage curation</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Feature this product in <strong>The Edit</strong> on the homepage. Lower rank
                numbers appear first.
              </p>
            </div>

            <Controller
              control={control}
              name="isFeatured"
              render={({ field }) => (
                <Field orientation="horizontal">
                  <Checkbox
                    id="product-featured"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked)}
                  />
                  <FieldLabel htmlFor="product-featured" className="font-normal">
                    Show this product in the homepage edit
                  </FieldLabel>
                </Field>
              )}
            />

            <Field data-invalid={!!errors.featuredRank} className="max-w-xs">
              <FieldLabel htmlFor="product-featured-rank">Featured rank</FieldLabel>
              <Input
                id="product-featured-rank"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                aria-invalid={!!errors.featuredRank}
                {...register("featuredRank")}
              />
              <p className="text-xs text-muted-foreground">
                Use 0 for the lead position, then 1, 2, 3…
              </p>
              <FieldError>{errors.featuredRank?.message}</FieldError>
            </Field>
          </section>

          <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold">Product images</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Add image URLs or upload files. The first image is the thumbnail.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => appendImage({ url: "" })}
              >
                <Plus /> Add image
              </Button>
            </div>

            {imageFields.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-foreground/30 py-10 text-center text-sm text-muted-foreground">
                <ImagePlus className="size-6" />
                No images added yet.
              </div>
            ) : (
              <div className="space-y-3">
                {imageFields.map((image, index) => (
                  <div key={image.id} className="space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="mt-2 w-12 shrink-0 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {index + 1}
                      </span>
                      <Input
                        className="font-mono"
                        placeholder="https://… or /uploads/image.jpg"
                        aria-label={`Image ${index + 1} URL`}
                        {...register(`images.${index}.url`)}
                      />
                      <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-foreground bg-secondary px-3 text-xs font-bold transition-colors hover:bg-primary hover:text-primary-foreground">
                        {uploading[index] ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        <span className="hidden sm:inline">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(event) => handleImageUpload(event, index)}
                        />
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove image ${index + 1}`}
                        onClick={() => removeImage(index)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <FieldError>{
                      errors.images?.[index]?.url?.message || errors.images?.message
                    }</FieldError>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold">Variants</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Optional configurations such as size, color, or storage capacity.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  appendVariant({
                    name: "",
                    sku: "",
                    priceDelta: "0.00",
                    stock: "0",
                  })
                }
              >
                <Plus /> Add variant
              </Button>
            </div>

            {variantFields.length === 0 ? (
              <div className="rounded-lg border border-dashed border-foreground/30 py-10 text-center text-sm text-muted-foreground">
                No variants. This product sells at the base price and stock level.
              </div>
            ) : (
              <div className="space-y-3">
                {variantFields.map((variant, index) => (
                  <div
                    key={variant.id}
                    className="grid grid-cols-1 gap-3 rounded-lg border border-foreground/20 bg-background/40 p-4 sm:grid-cols-2 lg:grid-cols-5"
                  >
                    <Field data-invalid={!!errors.variants?.[index]?.name}>
                      <FieldLabel htmlFor={`variant-name-${index}`}>Name *</FieldLabel>
                      <Input
                        id={`variant-name-${index}`}
                        placeholder="e.g. Graphite / 128GB"
                        aria-invalid={!!errors.variants?.[index]?.name}
                        {...register(`variants.${index}.name`)}
                      />
                      <FieldError>{errors.variants?.[index]?.name?.message}</FieldError>
                    </Field>

                    <Field data-invalid={!!errors.variants?.[index]?.sku}>
                      <FieldLabel htmlFor={`variant-sku-${index}`}>SKU *</FieldLabel>
                      <Input
                        id={`variant-sku-${index}`}
                        className="font-mono"
                        placeholder="BAG-GRAPHITE-128"
                        aria-invalid={!!errors.variants?.[index]?.sku}
                        {...register(`variants.${index}.sku`)}
                      />
                      <FieldError>{errors.variants?.[index]?.sku?.message}</FieldError>
                    </Field>

                    <Field data-invalid={!!errors.variants?.[index]?.priceDelta}>
                      <FieldLabel htmlFor={`variant-price-${index}`}>Price delta *</FieldLabel>
                      <Input
                        id={`variant-price-${index}`}
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        aria-invalid={!!errors.variants?.[index]?.priceDelta}
                        {...register(`variants.${index}.priceDelta`)}
                      />
                      <FieldError>{errors.variants?.[index]?.priceDelta?.message}</FieldError>
                    </Field>

                    <Field data-invalid={!!errors.variants?.[index]?.stock}>
                      <FieldLabel htmlFor={`variant-stock-${index}`}>Stock *</FieldLabel>
                      <Input
                        id={`variant-stock-${index}`}
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        aria-invalid={!!errors.variants?.[index]?.stock}
                        {...register(`variants.${index}.stock`)}
                      />
                      <FieldError>{errors.variants?.[index]?.stock?.message}</FieldError>
                    </Field>

                    <div className="flex items-end justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove variant ${index + 1}`}
                        onClick={() => removeVariant(index)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                ))}
                <FieldError>{errors.variants?.message}</FieldError>
              </div>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              render={<Link href="/admin/products" />}
              nativeButton={false}
              variant="ghost"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Save />
              )}
              {isSubmitting
                ? isEdit
                  ? "Saving…"
                  : "Creating…"
                : isEdit
                  ? "Save changes"
                  : "Create product"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
