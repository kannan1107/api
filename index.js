import express from 'express';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import authRouter from './src/routes/authRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
import eventRoutes from './src/routes/eventRoutes.js';
import bookingRoutes from './src/routes/bookingRoutes.js';
import cors from 'cors';

dotenv.config();
const app = express();
app.use(cors())

// Handle text/plain as JSON before parsing
// app.use('/api', (req, res, next) => {
//     if (req.headers['content-type'] === 'text/plain') {
//         req.headers['content-type'] = 'application/json';
//     }
//     next();
// });

// app.use(express.json({ limit: '10mb' }));


// Custom JSON parser for debugging



app.use((req, res, next) => {
    console.log(req.method, req.url, new Date().toLocaleString());
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Content-Length:', req.headers['content-length']);
    console.log('Body:', req.body);
    console.log('Raw body type:', typeof req.body);
    next();
});


app.use("/api/auth", authRouter);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/booking', bookingRoutes);



app.use(errorHandler);



const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
    console.log('Server is running on port ', PORT);
    connectDB( );
});