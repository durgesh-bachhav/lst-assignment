import { Router } from "express";
import { customerRouter } from "../modules/customers";

export const apiRouter = Router();

apiRouter.use("/customers", customerRouter);