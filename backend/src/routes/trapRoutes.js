import { Router } from "express";
import {
  getDecoyMetaController,
  trapLoginController,
  trapProbeController,
} from "../controllers/trapController.js";

const router = Router();
router.get("/:slug/meta", getDecoyMetaController);
router.post("/:slug/login", trapLoginController);
router.all("/:slug/probe", trapProbeController);
export default router;