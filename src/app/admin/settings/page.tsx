"use client";

import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import {
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { SettingsFormSkeleton, SkeletonStatus } from "@/components/skeletons/admin";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { worldCurrencies } from "@/lib/currencies";
import {
  emptySettings,
  settingsSchema,
  type SettingsInput,
} from "@/lib/validations/settings";

function createBannerId() {
  return globalThis.crypto?.randomUUID?.() ?? `banner-${Date.now()}-${Math.random()}`;
}

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: emptySettings,
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "heroBanners",
  });

  useEffect(() => {
    let active = true;

    fetch("/api/v1/settings")
      .then((res) => (res.ok ? res.json() : Promise.resolve({ settings: {} })))
      .then((data) => {
        if (!active) return;
        const settings = data.settings || {};

        let banners: SettingsInput["heroBanners"] = [];
        try {
          const parsed = JSON.parse(settings.heroBanners || "[]");
          if (Array.isArray(parsed)) {
            banners = parsed.map((banner) => ({
              id: String(banner.id || createBannerId()),
              imageUrl: String(banner.imageUrl || ""),
              title: String(banner.title || ""),
              subtitle: String(banner.subtitle || ""),
              buttonText: String(banner.buttonText || ""),
              buttonLink: String(banner.buttonLink || "/shop"),
            }));
          }
        } catch {
          banners = [];
        }

        const displayType = ["both", "logo", "text"].includes(settings.logoDisplayType)
          ? settings.logoDisplayType
          : "both";

        reset({
          logoText: settings.logoText || "ghizlaneStore",
          logoUrl: settings.logoUrl || "",
          faviconUrl: settings.faviconUrl || "",
          logoDisplayType: displayType,
          siteTitle: settings.siteTitle || "ghizlaneStore",
          seoDescription:
            settings.seoDescription || "A modern storefront for thoughtful shopping.",
          currencyCode: settings.currencyCode || "USD",
          footerText: settings.footerText || "",
          footerMailAddress: settings.footerMailAddress || "",
          footerOfficeAddress: settings.footerOfficeAddress || "",
          socialFacebook: settings.socialFacebook || "",
          socialTwitter: settings.socialTwitter || "",
          socialYoutube: settings.socialYoutube || "",
          socialInstagram: settings.socialInstagram || "",
          heroBanners: banners,
        });
      })
      .catch((error) => {
        console.error("Error fetching settings:", error);
        if (active) toast.error("Failed to load settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reset]);

  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    key: string,
    onUrl: (url: string) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading((current) => ({ ...current, [key]: true }));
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

      onUrl(data.url);
      event.target.value = "";
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading((current) => ({ ...current, [key]: false }));
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      ...values,
      heroBanners: JSON.stringify(values.heroBanners),
    };

    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || "Failed to save settings.");
      }

      toast.success("Settings saved");
      reset(values);
      window.setTimeout(() => window.location.reload(), 600);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save settings.");
    }
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AdminPageHeader
        eyebrow="Administration / Settings"
        title="Site settings"
        description="Manage branding, search metadata, footer details, and homepage slides."
      />

      {loading ? (
        <SkeletonStatus label="Loading settings…">
          <SettingsFormSkeleton />
        </SkeletonStatus>
      ) : (
        <form onSubmit={onSubmit} className="space-y-6" noValidate>
          <Tabs defaultValue="branding">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="branding">Branding</TabsTrigger>
              <TabsTrigger value="seo">SEO & currency</TabsTrigger>
              <TabsTrigger value="footer">Footer & social</TabsTrigger>
              <TabsTrigger value="hero">Homepage slides</TabsTrigger>
            </TabsList>

            <TabsContent value="branding" className="mt-4">
              <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
                <div>
                  <h2 className="text-base font-extrabold">Brand identity</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose how the store name and mark appear in the header.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field data-invalid={!!errors.logoText}>
                    <FieldLabel htmlFor="logo-text">Store name *</FieldLabel>
                    <Input
                      id="logo-text"
                      placeholder="ghizlaneStore"
                      aria-invalid={!!errors.logoText}
                      {...register("logoText")}
                    />
                    <FieldError>{errors.logoText?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.logoDisplayType}>
                    <FieldLabel htmlFor="logo-display">Logo display</FieldLabel>
                    <select
                      id="logo-display"
                      className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      {...register("logoDisplayType")}
                    >
                      <option value="both">Logo and text</option>
                      <option value="logo">Logo only</option>
                      <option value="text">Text only</option>
                    </select>
                    <FieldError>{errors.logoDisplayType?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.logoUrl}>
                    <FieldLabel htmlFor="logo-url">Logo image URL</FieldLabel>
                    <div className="flex gap-2">
                      <Input
                        id="logo-url"
                        className="font-mono"
                        placeholder="/uploads/logo.png"
                        aria-invalid={!!errors.logoUrl}
                        {...register("logoUrl")}
                      />
                      <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-foreground bg-secondary px-3 text-xs font-bold transition-colors hover:bg-primary hover:text-primary-foreground">
                        {uploading.logo ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(event) =>
                            handleUpload(event, "logo", (url) =>
                              setValue("logoUrl", url, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            )
                          }
                        />
                      </label>
                    </div>
                    <FieldError>{errors.logoUrl?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.faviconUrl}>
                    <FieldLabel htmlFor="favicon-url">Favicon URL</FieldLabel>
                    <div className="flex gap-2">
                      <Input
                        id="favicon-url"
                        className="font-mono"
                        placeholder="/favicon.ico"
                        aria-invalid={!!errors.faviconUrl}
                        {...register("faviconUrl")}
                      />
                      <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-foreground bg-secondary px-3 text-xs font-bold transition-colors hover:bg-primary hover:text-primary-foreground">
                        {uploading.favicon ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(event) =>
                            handleUpload(event, "favicon", (url) =>
                              setValue("faviconUrl", url, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            )
                          }
                        />
                      </label>
                    </div>
                    <FieldError>{errors.faviconUrl?.message}</FieldError>
                  </Field>
                </div>
              </section>
            </TabsContent>

            <TabsContent value="seo" className="mt-4">
              <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
                <div>
                  <h2 className="text-base font-extrabold">Search &amp; currency</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Browser title, meta description, and storefront currency.
                  </p>
                </div>

                <Field data-invalid={!!errors.siteTitle}>
                  <FieldLabel htmlFor="site-title">Page title *</FieldLabel>
                  <Input
                    id="site-title"
                    placeholder="ghizlaneStore - Everyday essentials"
                    aria-invalid={!!errors.siteTitle}
                    {...register("siteTitle")}
                  />
                  <FieldError>{errors.siteTitle?.message}</FieldError>
                </Field>

                <Field data-invalid={!!errors.seoDescription}>
                  <FieldLabel htmlFor="seo-description">Meta description *</FieldLabel>
                  <Textarea
                    id="seo-description"
                    rows={3}
                    placeholder="Describe the store for search engines…"
                    aria-invalid={!!errors.seoDescription}
                    {...register("seoDescription")}
                  />
                  <FieldError>{errors.seoDescription?.message}</FieldError>
                </Field>

                <Field data-invalid={!!errors.currencyCode}>
                  <FieldLabel htmlFor="currency-code">Currency</FieldLabel>
                  <select
                    id="currency-code"
                    className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("currencyCode")}
                  >
                    {worldCurrencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.name}
                      </option>
                    ))}
                  </select>
                  <FieldError>{errors.currencyCode?.message}</FieldError>
                </Field>
              </section>
            </TabsContent>

            <TabsContent value="footer" className="mt-4">
              <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
                <div>
                  <h2 className="text-base font-extrabold">Footer &amp; social links</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Contact details and social profiles shown across the storefront.
                  </p>
                </div>

                <Field data-invalid={!!errors.footerText}>
                  <FieldLabel htmlFor="footer-text">Footer note</FieldLabel>
                  <Input
                    id="footer-text"
                    placeholder="A short tagline or legal note"
                    aria-invalid={!!errors.footerText}
                    {...register("footerText")}
                  />
                  <FieldError>{errors.footerText?.message}</FieldError>
                </Field>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field data-invalid={!!errors.footerMailAddress}>
                    <FieldLabel htmlFor="footer-mail">Mailing address</FieldLabel>
                    <Input
                      id="footer-mail"
                      placeholder="123 Example Street, Cairo"
                      aria-invalid={!!errors.footerMailAddress}
                      {...register("footerMailAddress")}
                    />
                    <FieldError>{errors.footerMailAddress?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.footerOfficeAddress}>
                    <FieldLabel htmlFor="footer-office">Office address</FieldLabel>
                    <Input
                      id="footer-office"
                      placeholder="42 Business Road, Cairo"
                      aria-invalid={!!errors.footerOfficeAddress}
                      {...register("footerOfficeAddress")}
                    />
                    <FieldError>{errors.footerOfficeAddress?.message}</FieldError>
                  </Field>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field data-invalid={!!errors.socialFacebook}>
                    <FieldLabel htmlFor="social-facebook">Facebook URL</FieldLabel>
                    <Input
                      id="social-facebook"
                      placeholder="https://facebook.com/…"
                      aria-invalid={!!errors.socialFacebook}
                      {...register("socialFacebook")}
                    />
                    <FieldError>{errors.socialFacebook?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.socialTwitter}>
                    <FieldLabel htmlFor="social-twitter">X / Twitter URL</FieldLabel>
                    <Input
                      id="social-twitter"
                      placeholder="https://x.com/…"
                      aria-invalid={!!errors.socialTwitter}
                      {...register("socialTwitter")}
                    />
                    <FieldError>{errors.socialTwitter?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.socialInstagram}>
                    <FieldLabel htmlFor="social-instagram">Instagram URL</FieldLabel>
                    <Input
                      id="social-instagram"
                      placeholder="https://instagram.com/…"
                      aria-invalid={!!errors.socialInstagram}
                      {...register("socialInstagram")}
                    />
                    <FieldError>{errors.socialInstagram?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!errors.socialYoutube}>
                    <FieldLabel htmlFor="social-youtube">YouTube URL</FieldLabel>
                    <Input
                      id="social-youtube"
                      placeholder="https://youtube.com/…"
                      aria-invalid={!!errors.socialYoutube}
                      {...register("socialYoutube")}
                    />
                    <FieldError>{errors.socialYoutube?.message}</FieldError>
                  </Field>
                </div>
              </section>
            </TabsContent>

            <TabsContent value="hero" className="mt-4">
              <section className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold">Homepage slides</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Add up to eight banners for the homepage hero slider.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      append({
                        id: createBannerId(),
                        imageUrl: "",
                        title: "New headline",
                        subtitle: "Describe this promotion in a sentence.",
                        buttonText: "Shop now",
                        buttonLink: "/shop",
                      })
                    }
                  >
                    <Plus /> Add slide
                  </Button>
                </div>

                {fields.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-foreground/30 py-10 text-center text-sm text-muted-foreground">
                    <ImagePlus className="size-6" />
                    No hero slides configured. The storefront will use a default banner.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {fields.map((banner, index) => (
                      <div
                        key={banner.id}
                        className="space-y-3 rounded-lg border border-foreground/20 bg-background/40 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Slide {index + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove slide ${index + 1}`}
                            onClick={() => remove(index)}
                          >
                            <Trash2 />
                          </Button>
                        </div>

                        <Field data-invalid={!!errors.heroBanners?.[index]?.imageUrl}>
                          <FieldLabel htmlFor={`banner-image-${index}`}>Image URL</FieldLabel>
                          <div className="flex gap-2">
                            <Input
                              id={`banner-image-${index}`}
                              className="font-mono"
                              placeholder="/uploads/hero.jpg"
                              aria-invalid={!!errors.heroBanners?.[index]?.imageUrl}
                              {...register(`heroBanners.${index}.imageUrl`)}
                            />
                            <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-foreground bg-secondary px-3 text-xs font-bold transition-colors hover:bg-primary hover:text-primary-foreground">
                              {uploading[`banner-${index}`] ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Upload className="size-3.5" />
                              )}
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(event) =>
                                  handleUpload(event, `banner-${index}`, (url) =>
                                    setValue(`heroBanners.${index}.imageUrl`, url, {
                                      shouldDirty: true,
                                      shouldValidate: true,
                                    })
                                  )
                                }
                              />
                            </label>
                          </div>
                          <FieldError>
                            {errors.heroBanners?.[index]?.imageUrl?.message}
                          </FieldError>
                        </Field>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <Field data-invalid={!!errors.heroBanners?.[index]?.title}>
                            <FieldLabel htmlFor={`banner-title-${index}`}>Headline *</FieldLabel>
                            <Input
                              id={`banner-title-${index}`}
                              placeholder="Everyday essentials"
                              aria-invalid={!!errors.heroBanners?.[index]?.title}
                              {...register(`heroBanners.${index}.title`)}
                            />
                            <FieldError>
                              {errors.heroBanners?.[index]?.title?.message}
                            </FieldError>
                          </Field>

                          <Field data-invalid={!!errors.heroBanners?.[index]?.subtitle}>
                            <FieldLabel htmlFor={`banner-subtitle-${index}`}>Subtitle *</FieldLabel>
                            <Input
                              id={`banner-subtitle-${index}`}
                              placeholder="A short supporting message"
                              aria-invalid={!!errors.heroBanners?.[index]?.subtitle}
                              {...register(`heroBanners.${index}.subtitle`)}
                            />
                            <FieldError>
                              {errors.heroBanners?.[index]?.subtitle?.message}
                            </FieldError>
                          </Field>

                          <Field data-invalid={!!errors.heroBanners?.[index]?.buttonText}>
                            <FieldLabel htmlFor={`banner-button-${index}`}>Button text *</FieldLabel>
                            <Input
                              id={`banner-button-${index}`}
                              placeholder="Shop now"
                              aria-invalid={!!errors.heroBanners?.[index]?.buttonText}
                              {...register(`heroBanners.${index}.buttonText`)}
                            />
                            <FieldError>
                              {errors.heroBanners?.[index]?.buttonText?.message}
                            </FieldError>
                          </Field>

                          <Field data-invalid={!!errors.heroBanners?.[index]?.buttonLink}>
                            <FieldLabel htmlFor={`banner-link-${index}`}>Button link *</FieldLabel>
                            <Input
                              id={`banner-link-${index}`}
                              className="font-mono"
                              placeholder="/shop"
                              aria-invalid={!!errors.heroBanners?.[index]?.buttonLink}
                              {...register(`heroBanners.${index}.buttonLink`)}
                            />
                            <FieldError>
                              {errors.heroBanners?.[index]?.buttonLink?.message}
                            </FieldError>
                          </Field>
                        </div>
                      </div>
                    ))}
                    <FieldError>{errors.heroBanners?.message}</FieldError>
                  </div>
                )}
              </section>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
              {isSubmitting ? "Saving…" : "Save settings"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
