const Appointment = require('../models/Appointment');

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Public
exports.createAppointment = async (req, res, next) => {
    try {
        const appointment = await Appointment.create(req.body);
        res.status(201).json({
            success: true,
            data: appointment,
            message: 'Appointment booked successfully! We will contact you shortly.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all appointments (Optional, for admin use)
// @route   GET /api/appointments
// @access  Private (In a full app)
exports.getAppointments = async (req, res, next) => {
    try {
        const appointments = await Appointment.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        next(error);
    }
};
