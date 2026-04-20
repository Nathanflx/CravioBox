import { Router } from "express";
import { register, login } from "../controller/auth_controller";
import { validate } from "../middleware/validate";
import { registerSchema, loginSchema } from "../validasi/auth_validasi";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

export default router;