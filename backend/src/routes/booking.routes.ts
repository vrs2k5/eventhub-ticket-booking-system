import { Router } from "express";

import {
  authenticate,
} from "../middleware/auth.middleware";

import {
  myBookingsHandler,
  cancelBookingHandler,
} from "../controllers/booking.controller";

const router = Router();

router.get(
  "/me",
  authenticate,
  myBookingsHandler
);

router.post(
  "/:id/cancel",
  authenticate,
  cancelBookingHandler
);

export default router;
