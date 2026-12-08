import { Router } from "express";
import { createDecoyController, getAllDecoysController } from "../controllers/decoyController.js";

const router = Router();
router.get("/", getAllDecoysController);
router.post("/", createDecoyController);
export default router;
