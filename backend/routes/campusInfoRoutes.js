import { Router } from "express";
import campusGuideData from "../data/campusGuideData.js";

const router = Router();

// Public endpoint serving the curated campus information
router.get("/", (req, res) => {
  res.json(campusGuideData);
});

export default router;

