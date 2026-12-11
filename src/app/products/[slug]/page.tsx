import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductInteractiveDetails from "@/components/ProductInteractiveDetails";
import ProductCard from "@/components/ProductCard";
import { Metadata } from "next";
import { getSettings } from "@/lib/settings";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const [product, settings] = await Promise.all([
    prisma.product.findUnique({
      where: { slug: resolvedParams.slug },
      select: { name: true, description: true },
    }),
    getSettings(),
  ]);

  if (!product) {
    return {
      title: `Product Not Found | ${settings.siteTitle}`,
    };
  }

  return {
    title: `${product.name} | ${settings.siteTitle}`,
    description: product.description.substring(0, 160),
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = await params;

  const product = await prisma.product.findUnique({
    where: { slug: resolvedParams.slug },
    include: {
      category: {
        select: { name: true, slug: true },
      },
      variants: {
        orderBy: { name: "asc" },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    orderBy: { createdAt: "desc" },
    take: 4,
    include: {
      category: { select: { name: true, slug: true } },
    },
  });

  const serializedProduct = {
    ...product,
    price: product.price.toString(),
    compareAtPrice: product.compareAtPrice ? product.compareAtPrice.toString() : null,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    variants: product.variants.map((variant) => ({
      ...variant,
      priceDelta: variant.priceDelta.toString(),
      createdAt: variant.createdAt.toISOString(),
      updatedAt: variant.updatedAt.toISOString(),
    })),
    reviews: product.reviews.map((review) => ({
      ...review,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString(),
    })),
  };

  const serializedRelated = related.map((item) => ({
    ...item,
    price: item.price.toString(),
    compareAtPrice: item.compareAtPrice ? item.compareAtPrice.toString() : null,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        <ProductInteractiveDetails product={serializedProduct} />

        {serializedRelated.length > 0 && (
          <section className="border-t bg-surface">
            <div className="container-page py-14">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">You may also like</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                    More from {product.category.name}
                  </h2>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
                {serializedRelated.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
