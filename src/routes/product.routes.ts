import { Router } from "express";
import { ProductController } from "../controllers/product.controller";
import { authenticateJWT, requireRole } from "../middlewares/auth.middleware";

const router = Router();

// Apply auth check to all product routes
router.use(authenticateJWT);

router.get("/", ProductController.getAll);
router.post("/", requireRole(["ADMIN"]), ProductController.create);
router.put("/:id", requireRole(["ADMIN"]), ProductController.update);
router.delete("/:id", requireRole(["ADMIN"]), ProductController.delete);

export default router;
