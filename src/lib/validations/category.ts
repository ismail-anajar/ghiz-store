import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a category name")
    .max(60, "Keep the name under 60 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Enter a URL slug")
    .max(80, "Keep the slug under 80 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and single hyphens"
    ),
});

export type CategoryInput = z.infer<typeof categorySchema>;
