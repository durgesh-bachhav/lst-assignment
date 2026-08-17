import type { Request, Response, NextFunction } from "express";
import { customerService } from "./customer.service";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "./customer.types";

export const customerController = {
  async list(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const customers = await customerService.listCustomers();
      res.json({ success: true, data: customers });
    } catch (err) {
      next(err);
    }
  },

  async create(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const input = req.body as CreateCustomerInput;
      const customer = await customerService.createCustomer(input);
      res.status(201).json({ success: true, data: customer });
    } catch (err) {
      next(err);
    }
  },

  async update(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params as unknown as { id: number };
      const input = req.body as UpdateCustomerInput;
      const customer = await customerService.updateCustomer(id, input);
      res.json({ success: true, data: customer });
    } catch (err) {
      next(err);
    }
  },

  async remove(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params as unknown as { id: number };
      const result = await customerService.deleteCustomer(id);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
};