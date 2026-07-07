import { Router } from "express";
import { TransactionController } from "../controllers/transaction.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";

const router = Router();

// Protect all transaction routes
router.use(authenticateJWT);

router.post("/", TransactionController.checkout);
router.get("/", TransactionController.getHistory);
router.get("/:id", TransactionController.getDetail);

export default router;
