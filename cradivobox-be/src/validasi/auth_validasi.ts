import Joi from "joi";
export const registerSchema = Joi.object({
  username: Joi.string().min(3).max(20).required().messages({
    "string.min": "Username minimal 3 karakter",
    "string.max": "Username maksimal 20 karakter",
    "any.required": "Username wajib diisi"
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Format email tidak valid",
    "any.required": "Email wajib diisi"
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "Password minimal 6 karakter",
    "any.required": "Password wajib diisi"
  }),
  role: Joi.string().valid("anak", "guru", "orang_tua", "kreator").optional(),
  adminSecret: Joi.string().optional()
});

export const loginSchema = Joi.object({
  username: Joi.string().required().messages({
    "any.required": "Username wajib diisi"
  }),
  password: Joi.string().required().messages({
    "any.required": "Password wajib diisi"
  })
});