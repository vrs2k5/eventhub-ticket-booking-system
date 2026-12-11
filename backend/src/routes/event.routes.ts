import { Router } from "express";
import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware";
import {
  createEventHandler,
  listEventsHandler,
  searchEventsHandler,
  updateEventHandler,
  deleteEventHandler,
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

router.put(
  "/:id",
  authenticate,
  requireAdmin,
  updateEventHandler
);

router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  deleteEventHandler
);

export default router;
