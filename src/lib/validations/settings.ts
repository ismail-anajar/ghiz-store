import { z } from "zod";

const optionalAssetPath = z
  .string()
  .trim()
  .max(500, "This value is too long")
  .refine(
    (value) => value === "" || /^(https?:\/\/|\/)/.test(value),
    "Enter a full URL or a path starting with /"
  );

const optionalLink = z
  .string()
  .trim()
  .max(300, "This value is too long")
  .refine(
    (value) => value === "" || /^(https?:\/\/|\/|#)/.test(value),
    "Enter a full URL, or a path starting with /"
  );

const bannerSchema = z.object({
  id: z.string().min(1),
  imageUrl: optionalAssetPath,
  title: z.string().trim().min(1, "Enter a headline").max(120, "Headline is too long"),
  subtitle: z.string().trim().min(1, "Enter a subtitle").max(240, "Subtitle is too long"),
  buttonText: z.string().trim().min(1, "Enter button text").max(40, "Button text is too long"),
  buttonLink: z
    .string()
    .trim()
    .min(1, "Enter a link")
    .max(300, "Link is too long")
    .refine(
      (value) => /^(https?:\/\/|\/|#)/.test(value),
      "Enter a full URL, or a path starting with /"
    ),
});

export const settingsSchema = z.object({
  logoText: z.string().trim().min(1, "Enter your store name").max(40, "Name is too long"),
  logoUrl: optionalAssetPath,
  faviconUrl: optionalAssetPath,
  logoDisplayType: z.enum(["both", "logo", "text"]),
  siteTitle: z.string().trim().min(1, "Enter a page title").max(90, "Title is too long"),
  seoDescription: z
    .string()
    .trim()
    .min(1, "Enter a meta description")
    .max(200, "Keep the description under 200 characters"),
  currencyCode: z.string().trim().length(3, "Choose a currency"),
  footerText: z.string().trim().max(200, "Footer text is too long"),
  footerMailAddress: z.string().trim().max(400, "Address is too long"),
  footerOfficeAddress: z.string().trim().max(400, "Address is too long"),
  socialFacebook: optionalLink,
  socialTwitter: optionalLink,
  socialYoutube: optionalLink,
  socialInstagram: optionalLink,
  heroBanners: z.array(bannerSchema).max(8, "Use up to 8 slides"),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
export type HeroBannerInput = z.infer<typeof bannerSchema>;

export const emptySettings: SettingsInput = {
  logoText: "",
  logoUrl: "",
  faviconUrl: "",
  logoDisplayType: "both",
  siteTitle: "",
  seoDescription: "",
  currencyCode: "USD",
  footerText: "",
  footerMailAddress: "",
  footerOfficeAddress: "",
  socialFacebook: "",
  socialTwitter: "",
  socialYoutube: "",
  socialInstagram: "",
  heroBanners: [],
};
