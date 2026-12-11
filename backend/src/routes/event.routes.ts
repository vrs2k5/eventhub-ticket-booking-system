import { Router } from "express";
import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware";
import {
  createEventHandler,
  listEventsHandler,
  searchEventsHandler,
} from "../controllers/event.controller";

const router = Router();

router.get(
  "/",
  authenticate,
  listEventsHandler
);

router.get(
  "/search",
  authenticate,
  searchEventsHandler
);

router.post(
  "/",
  authenticate,
  requireAdmin,
  createEventHandler
);

export default router;
