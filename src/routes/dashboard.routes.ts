import { Router } from "express";
import { DashboardController } from "../controllers/dashboard.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";

const router = Router();

// Protect all dashboard routes
router.use(authenticateJWT);

router.get("/summary", DashboardController.getSummary);

export default router;
