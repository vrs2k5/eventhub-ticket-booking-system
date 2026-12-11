ALTER TABLE "Event"
ADD CONSTRAINT "event_seats_non_negative"
CHECK ("seatsAvailable" >= 0);

ALTER TABLE "Event"
ADD CONSTRAINT "event_price_non_negative"
CHECK ("ticketPrice" >= 0);

ALTER TABLE "Booking"
ADD CONSTRAINT "booking_tickets_positive"
CHECK ("tickets" > 0);

ALTER TABLE "Booking"
ADD CONSTRAINT "booking_total_non_negative"
CHECK ("totalPrice" >= 0);
