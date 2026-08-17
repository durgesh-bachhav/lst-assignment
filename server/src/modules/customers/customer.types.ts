import type { z } from "zod";
import type {
  createCustomerSchema,
  updateCustomerSchema,
} from "./customer.schema";

export type CustomerStatus = z.infer<typeof createCustomerSchema>["status"];

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

export type CustomerIdParam = z.infer<
  typeof import("./customer.schema").customerIdParamSchema
>;

export type CustomerResponse = {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  createdAt: Date;
};