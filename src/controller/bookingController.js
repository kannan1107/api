import Booking from "../model/Booking.js";
import Event from "../model/Event.js";
import sendEmail from "../utils/sendEmail.js";

// POST /api/booking - Create ticket booking
export const createBooking = async (req, res) => {
    try {
        const { eventId, ticketType, quantity } = req.body;

        if (!eventId || !ticketType || !quantity) {
            return res.status(400).json({
                status: "error",
                message: "Event ID, ticket type, and quantity are required"
            });
        }

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({
                status: "error",
                message: "Event not found"
            });
        }

        // Check ticket availability
        const availableTickets = ticketType === 'vip' ? event.viptickets : event.regulartickets;
        if (quantity > availableTickets) {
            return res.status(400).json({
                status: "error",
                message: `Only ${availableTickets} ${ticketType} tickets available`
            });
        }

        // Calculate total amount (you can set your own pricing logic)
        const ticketPrice = ticketType === 'vip' ? 100 : 50; // Example prices
        const totalAmount = ticketPrice * quantity;

        const booking = await Booking.create({
            event: eventId,
            user: req.user._id,
            ticketType,
            quantity,
            totalAmount
        });

        res.status(201).json({
            status: "success",
            message: "Booking created successfully",
            booking,
            totalAmount
        });

    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};

// POST /api/booking/:id/payment - Process payment
export const processPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentMethod } = req.body;

        const booking = await Booking.findById(id).populate('event').populate('user');
        if (!booking) {
            return res.status(404).json({
                status: "error",
                message: "Booking not found"
            });
        }

        if (booking.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                status: "error",
                message: "Unauthorized"
            });
        }

        // Simulate payment processing
        const paymentId = `pay_${Date.now()}`;
        
        // Update booking status
        booking.paymentStatus = 'completed';
        booking.paymentId = paymentId;
        await booking.save();

        // Update event ticket count
        const event = await Event.findById(booking.event._id);
        if (booking.ticketType === 'vip') {
            event.viptickets -= booking.quantity;
        } else {
            event.regulartickets -= booking.quantity;
        }
        await event.save();

        // Send confirmation email
        try {
            await sendEmail({
                to: req.user.email,
                subject: "Ticket Booking Confirmed",
                text: `Hello ${req.user.name},\n\nYour ticket booking has been confirmed!\n\nBooking Details:\nEvent: ${event.title}\nTicket Type: ${booking.ticketType.toUpperCase()}\nQuantity: ${booking.quantity}\nTotal Amount: $${booking.totalAmount}\nPayment ID: ${paymentId}\n\nThank you for your booking!`
            });
        } catch (emailError) {
            console.log('Email sending failed:', emailError.message);
        }

        res.status(200).json({
            status: "success",
            message: "Payment processed successfully",
            booking,
            paymentId
        });

    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};

// GET /api/booking - Get user bookings
export const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('event', 'title date location')
            .sort({ bookingDate: -1 });

        res.status(200).json({
            status: "success",
            results: bookings.length,
            bookings
        });

    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};