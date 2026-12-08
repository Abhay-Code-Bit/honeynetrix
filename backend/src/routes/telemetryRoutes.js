import { Router } from "express";
import {
  exportBlocklistController,
  exportStixController,
  getLogsController,
  getStatsController,
} from "../controllers/telemetryController.js";

const router = Router();
router.get("/logs", getLogsController);
router.get("/stats", getStatsController);
router.get("/export/blocklist", exportBlocklistController);
router.get("/export/stix", exportStixController);
export default router;