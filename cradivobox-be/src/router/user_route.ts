import { Router } from "express";
import { getProfile, updateProfile, getLeaderboard, getAllUsers } from "../controller/user_controller";
import { verifyToken, verifyAdmin } from "../middleware/auth_middleware";

const router = Router();

router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);
router.get("/leaderboard", getLeaderboard);
router.get("/all", verifyToken, verifyAdmin, getAllUsers);

export default router;