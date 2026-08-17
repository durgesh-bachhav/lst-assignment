import { Router } from "express";
import { customerController } from "./customer.controller";
import { validate } from "../../middlewares/validation.middleware";
import {
  createCustomerSchema,
  customerIdParamSchema,
  updateCustomerSchema,
} from "./customer.schema";

export const customerRouter = Router();

customerRouter.get("/", customerController.list);
customerRouter.post(
  "/",
  validate(createCustomerSchema),
  customerController.create
);
customerRouter.put(
  "/:id",
  validate(customerIdParamSchema, "params"),
  validate(updateCustomerSchema),
  customerController.update
);
customerRouter.delete(
  "/:id",
  validate(customerIdParamSchema, "params"),
  customerController.remove
);