import express from "express";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProduct,
  updateProduct,
} from "../controllers/productControllers.js";
import { authenticate, requireCatalogAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllProducts);
router.get("/:id", getProduct);
router.post("/", authenticate, requireCatalogAdmin, createProduct);
router.delete("/:id", authenticate, requireCatalogAdmin, deleteProduct);
router.put("/:id", authenticate, requireCatalogAdmin, updateProduct);

export default router;
