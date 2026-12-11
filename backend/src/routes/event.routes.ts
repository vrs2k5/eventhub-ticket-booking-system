import { Router } from "express";
import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware";
import {
  createEventHandler,
} from "../controllers/event.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  requireAdmin,
  createEventHandler
);

export default router;
