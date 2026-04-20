import { Router } from "express";
import { getAllPanduan, getPanduanDetail, createPanduan, updatePanduan, deletePanduan } from "../controller/panduan_controller";
import { verifyToken } from "../middleware/auth_middleware";

const router = Router();

router.get("/", getAllPanduan);
router.get("/:uuid", getPanduanDetail);
router.post("/", verifyToken, createPanduan);
router.put("/:uuid", verifyToken, updatePanduan);
router.delete("/:uuid", verifyToken, deletePanduan);

export default router;