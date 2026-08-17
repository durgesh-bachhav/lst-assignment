import { z } from "zod";

export const customerStatusSchema = z.enum(["Active", "Inactive"]);

export const createCustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Email must be a valid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone is required")
    .max(30, "Phone must be at most 30 characters"),
  status: customerStatusSchema,
});

export const updateCustomerSchema = createCustomerSchema;

export const customerIdParamSchema = z.object({
  id: z.coerce
    .number()
    .int("Customer id must be an integer")
    .positive("Customer id must be a positive integer"),
});