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
  addSeatsHandler,
} from "../controllers/event.controller";

import { bookTicketsHandler } from "../controllers/booking.controller";

const router = Router();

router.get("/", authenticate, listEventsHandler);

router.get("/search", authenticate, searchEventsHandler);

router.post("/", authenticate, requireAdmin, createEventHandler);

router.put("/:id", authenticate, requireAdmin, updateEventHandler);

router.delete("/:id", authenticate, requireAdmin, deleteEventHandler);

router.post("/:id/book", authenticate, bookTicketsHandler);

router.post(
  "/:id/add-seats",
  authenticate,
  requireAdmin,
  addSeatsHandler
);

export default router;
