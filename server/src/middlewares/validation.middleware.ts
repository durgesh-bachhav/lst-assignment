import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";

export type ValidationSources = "body" | "params" | "query";

export const validate =
  (schema: ZodSchema, source: ValidationSources = "body") =>
  (req: Request, res: Response, next: NextFunction) => {
    const data =
      source === "body"
        ? req.body
        : source === "params"
          ? req.params
          : req.query;

    const result = schema.safeParse(data);

    if (!result.success) {
      res.status(400).json({
        success: false,
        error: {
          message: "Validation failed",
          details: result.error.flatten().fieldErrors,
        },
      });
      return;
    }

    if (source === "body") req.body = result.data;
    if (source === "params") req.params = result.data as typeof req.params;

    next();
  };