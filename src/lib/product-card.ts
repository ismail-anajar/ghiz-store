interface ProductCardSource {
  id: string;
  name: string;
  slug: string;
  price: unknown;
  compareAtPrice: unknown;
  images: unknown;
  brand: string | null;
  stock: number | null;
  category?: { name: string } | null;
}

export function parseProductImages(images: unknown): string[] {
  try {
    if (typeof images === "string") {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) ? parsed.filter((image) => typeof image === "string") : [];
    }

    if (Array.isArray(images)) {
      return images.filter((image) => typeof image === "string") as string[];
    }
  } catch {
    return [];
  }

  return [];
}

export function firstProductImage(images: unknown): string {
  return parseProductImages(images)[0] || "";
}

export function toProductCard(product: ProductCardSource) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: String(product.price),
    compareAtPrice:
      product.compareAtPrice === null || product.compareAtPrice === undefined
        ? null
        : String(product.compareAtPrice),
    images: product.images,
    brand: product.brand,
    stock: product.stock,
    category: product.category ? { name: product.category.name } : undefined,
  };
}
