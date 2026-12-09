import express from "express";
import {
  addItem,
  deleteItem,
  getAllItems,
  UpdateItem,
} from "../controllers/cartControllers.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticate, addItem);
router.get("/", authenticate, getAllItems);

router.put("/id", authenticate, UpdateItem);
router.put("/", authenticate, UpdateItem);
router.delete("/", authenticate, deleteItem);

export default router;
