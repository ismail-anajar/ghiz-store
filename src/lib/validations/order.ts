import { z } from "zod";

export const orderStatuses = [
  "PENDING",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

export const orderStatusSchema = z.object({
  status: z.enum(orderStatuses),
});

export type OrderStatusValue = (typeof orderStatuses)[number];
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;
