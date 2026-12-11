import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Name is too long"),
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Add a short subject").max(120, "Subject is too long"),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more")
    .max(2000, "Message is too long"),
});

export type ContactInput = z.infer<typeof contactSchema>;
