import { z } from "zod";

export const addressSchema = z.object({
  line1: z
    .string()
    .trim()
    .min(3, "Enter your street address")
    .max(120, "Address is too long"),
  line2: z.string().trim().max(120, "Address is too long").optional(),
  city: z.string().trim().min(1, "Enter a city").max(80, "City is too long"),
  state: z.string().trim().min(1, "Enter a state or region").max(80, "State is too long"),
  postalCode: z
    .string()
    .trim()
    .min(3, "Enter a valid postal code")
    .max(20, "Postal code is too long"),
  country: z.string().trim().min(2, "Enter a country").max(80, "Country is too long"),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;
