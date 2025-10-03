import express from 'express';
import { createBooking, processPayment, getUserBookings } from '../controller/bookingController.js';
import { protect } from '../middleware/authmiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// POST /api/booking - Create booking
router.post('/', createBooking);

// POST /api/booking/:id/payment - Process payment
router.post('/:id/payment', processPayment);

// GET /api/booking - Get user bookings
router.get('/', getUserBookings);

export default router;