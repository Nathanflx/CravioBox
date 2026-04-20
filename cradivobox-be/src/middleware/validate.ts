import { Request, Response, NextFunction } from "express";
import { Schema } from "joi";

export const validate = (schema: Schema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      res.status(400).json({
        status: false,
        message: "Validasi gagal",
        errors: error.details.map(e => ({
          field: e.path[0],
          message: e.message
        }))
      });
      return;
    }

    req.body = value;
    next();
  };
};