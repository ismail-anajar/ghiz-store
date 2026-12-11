import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
  password: z
    .string()
    .max(72, "Password is too long")
    .refine((value) => value === "" || value.length >= 8, {
      message: "Use at least 8 characters",
    })
    .optional(),
});

export const passwordSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters").max(72, "Password is too long"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordInput = z.infer<typeof passwordSchema>;
