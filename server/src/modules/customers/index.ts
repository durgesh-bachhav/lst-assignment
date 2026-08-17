export { customerRouter } from "./customer.routes";
export { customerService } from "./customer.service";
export { customerController } from "./customer.controller";
export {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdParamSchema,
  customerStatusSchema,
} from "./customer.schema";
export type {
  CustomerStatus,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerResponse,
} from "./customer.types";