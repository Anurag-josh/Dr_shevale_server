const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const https = require('https');
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const appointmentRoutes = require('./routes/appointmentRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reportRoutes = require('./routes/reportRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');
const faqRoutes = require('./routes/faqRoutes');
const patientRoutes = require('./routes/patientRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const medicineRoutes = require('./routes/medicineRoutes');

const app = express();

// Security middleware
app.use(helmet());

// Body parser
app.use(express.json());

// Rate limiter for admin routes
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 5,
    message: "Too many requests. Try again later."
});

// Apply limiter to admin routes
app.use("/api/admin", limiter);

// Enable CORS
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:8080',
    'https://dr-shevale-server.onrender.com',
    process.env.CLIENT_URL || 'http://localhost:3000'
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// Mount routers
app.use('/api/appointments', appointmentRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/medicines', medicineRoutes);

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Base route
app.get('/', (req, res) => {
    res.status(200).send('API is running...');
});

// Health check route
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running'
    });
});

// Error handler middleware
app.use((err, req, res, next) => {
    console.error(err.stack);

    let error = { ...err };
    error.message = err.message;

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message);

        return res.status(400).json({
            success: false,
            error: message
        });
    }

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        return res.status(404).json({
            success: false,
            error: 'Resource not found'
        });
    }

    res.status(err.statusCode || 500).json({
        success: false,
        error: error.message || 'Server Error'
    });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(
    PORT,
    () => {
        console.log(
            `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
        );
    }
);

// Prevent Render from sleeping
const PING_URL = "https://dr-shevale-server.onrender.com";

setInterval(() => {
    https.get(PING_URL, (res) => {
        if (res.statusCode === 200 || res.statusCode === 404) {
            console.log("Keep-alive ping sent successfully. Render instance active.");
        } else {
            console.log(`Keep-alive ping received status code: ${res.statusCode}`);
        }
    }).on('error', (e) => {
        console.error(`Keep-alive ping got error: ${e.message}`);
    });
}, 10 * 60 * 1000); // 10 minutes

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);

    // Close server & exit process
    server.close(() => process.exit(1));
});