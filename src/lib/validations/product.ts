import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .min(2, "Enter a URL slug")
  .max(120, "Keep the slug under 120 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and single hyphens"
  );

const priceSchema = z
  .string()
  .trim()
  .min(1, "Enter a price")
  .refine((value) => Number.isFinite(Number(value)), "Enter a valid price")
  .refine((value) => Number(value) > 0, "Price must be greater than zero");

const optionalPriceSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0),
    "Enter a valid price"
  );

const stockSchema = z
  .string()
  .trim()
  .min(1, "Enter stock quantity")
  .regex(/^\d+$/, "Use a whole number");

const featuredRankSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d+$/.test(value), "Use a whole number");

const variantSchema = z.object({
  variantId: z.string().optional(),
  name: z.string().trim().min(1, "Enter a variant name").max(80, "Name is too long"),
  sku: z.string().trim().min(1, "Enter a SKU").max(60, "SKU is too long"),
  priceDelta: z
    .string()
    .trim()
    .min(1, "Enter a price adjustment")
    .refine((value) => Number.isFinite(Number(value)), "Enter a valid amount"),
  stock: stockSchema,
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a product name")
    .max(140, "Keep the name under 140 characters"),
  slug: slugSchema,
  brand: z.string().trim().max(80, "Brand name is too long"),
  categoryId: z.string().trim().min(1, "Choose a category"),
  description: z.string().trim().max(5000, "Description is too long"),
  price: priceSchema,
  compareAtPrice: optionalPriceSchema,
  stock: stockSchema,
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  featuredRank: featuredRankSchema,
  images: z
    .array(
      z.object({
        url: z.string().trim().max(500, "Image URL is too long"),
      })
    )
    .max(12, "Use up to 12 images"),
  variants: z.array(variantSchema).max(40, "Use up to 40 variants"),
});

export type ProductInput = z.infer<typeof productSchema>;
export type ProductVariantInput = z.infer<typeof variantSchema>;
