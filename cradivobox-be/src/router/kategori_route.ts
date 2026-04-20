import { Router } from "express";
import {
  getAllKategori,
  getKategoriById,
  createKategori,
  updateKategori,
  deleteKategori
} from "../controller/kategori_controller";
import { verifyToken, verifyAdmin } from "../middleware/auth_middleware";

const router = Router();

router.get("/", getAllKategori);
router.get("/:id", getKategoriById);
router.post("/", verifyToken, verifyAdmin, createKategori);
router.put("/:id", verifyToken, verifyAdmin, updateKategori);
router.delete("/:id", verifyToken, verifyAdmin, deleteKategori);

export default router;