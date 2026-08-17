import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { ApiError } from "../../middlewares/error.middleware";
import type {
  CreateCustomerInput,
  CustomerResponse,
  UpdateCustomerInput,
} from "./customer.types";

const toCustomerResponse = (customer: {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: Date;
}): CustomerResponse => customer as CustomerResponse;

export const customerService = {
  async listCustomers(): Promise<CustomerResponse[]> {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
    });
    return customers.map(toCustomerResponse);
  },

  async createCustomer(
    input: CreateCustomerInput
  ): Promise<CustomerResponse> {
    try {
      const customer = await prisma.customer.create({ data: input });
      return toCustomerResponse(customer);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new ApiError(
          409,
          "A customer with this email already exists"
        );
      }
      throw err;
    }
  },

  async updateCustomer(
    id: number,
    input: UpdateCustomerInput
  ): Promise<CustomerResponse> {
    try {
      const customer = await prisma.customer.update({
        where: { id },
        data: input,
      });
      return toCustomerResponse(customer);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new ApiError(
          409,
          "A customer with this email already exists"
        );
      }
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        throw new ApiError(404, "Customer not found");
      }
      throw err;
    }
  },

  async deleteCustomer(id: number): Promise<{ id: number }> {
    try {
      await prisma.customer.delete({ where: { id } });
      return { id };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        throw new ApiError(404, "Customer not found");
      }
      throw err;
    }
  },
};