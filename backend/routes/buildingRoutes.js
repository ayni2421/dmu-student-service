import express from "express";
import { authMiddleware, adminOnly } from "../middleware/authMiddleware.js";
import { createBuilding, getBuildings, getBuildingById, updateBuilding, deleteBuilding } from "../controllers/buildingController.js";

const router = express.Router();

router.route("/")
  .post(authMiddleware, adminOnly, createBuilding)
  .get(authMiddleware, getBuildings);

router.route("/:id")
  .get(authMiddleware, getBuildingById)
  .put(authMiddleware, adminOnly, updateBuilding)
  .delete(authMiddleware, adminOnly, deleteBuilding);

export default router;
