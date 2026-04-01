const Appointment = require('../models/Appointment');
const Enquiry = require('../models/Enquiry');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
    try {
        const totalAppointments = await Appointment.countDocuments();
        const pendingAppointments = await Appointment.countDocuments({ status: 'Pending' });
        const confirmedAppointments = await Appointment.countDocuments({ status: 'Confirmed' });
        const completedAppointments = await Appointment.countDocuments({ status: 'Completed' });
        const totalEnquiries = await Enquiry.countDocuments();

        // Get today's range
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        const todayAppointments = await Appointment.countDocuments({
            appointmentDate: { $gte: startOfToday, $lte: endOfToday }
        });

        res.status(200).json({
            success: true,
            data: {
                totalAppointments,
                pendingAppointments,
                confirmedAppointments,
                completedAppointments,
                totalEnquiries,
                todayAppointments
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Get all appointments with filters
// @route   GET /api/admin/appointments
// @access  Private/Admin
exports.getAllAppointments = async (req, res) => {
    try {
        const { search, date, status, page = 1, limit = 10 } = req.query;

        let query = {};

        // Search by patient name
        if (search) {
            query.patientName = { $regex: search, $options: 'i' };
        }

        // Filter by date
        if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            query.appointmentDate = { $gte: startDate, $lte: endDate };
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        const count = await Appointment.countDocuments(query);
        const appointmentsRaw = await Appointment.find(query)
            .sort({ appointmentDate: -1, createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean()
            .exec();

        // Handle migration gracefully (date vs appointmentDate, timeSlot vs preferredTime)
        const appointments = appointmentsRaw.map(app => ({
            ...app,
            appointmentDate: app.appointmentDate || app.date || app.createdAt,
            timeSlot: app.timeSlot || app.preferredTime || ''
        }));

        res.status(200).json({
            success: true,
            data: appointments,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            totalCount: count
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update appointment status
// @route   PUT /api/admin/appointments/:id/status
// @access  Private/Admin
exports.updateAppointmentStatus = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!appointment) {
            return res.status(404).json({ success: false, error: 'Appointment not found' });
        }

        res.status(200).json({ success: true, data: appointment });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Delete appointment
// @route   DELETE /api/admin/appointments/:id
// @access  Private/Admin
exports.deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(req.params.id);

        if (!appointment) {
            return res.status(404).json({ success: false, error: 'Appointment not found' });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Export appointments to Excel
// @route   GET /api/admin/appointments/export
// @access  Private/Admin
exports.exportAppointments = async (req, res) => {
    try {
        const ExcelJS = require('exceljs');
        const appointmentsRaw = await Appointment.find().sort({ appointmentDate: -1 }).lean();

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Appointments');

        worksheet.columns = [
            { header: 'Patient Name', key: 'patientName', width: 20 },
            { header: 'Phone', key: 'phone', width: 15 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Date', key: 'appointmentDate', width: 15 },
            { header: 'Time Slot', key: 'timeSlot', width: 15 },
            { header: 'Service Type', key: 'serviceType', width: 20 },
            { header: 'Message', key: 'message', width: 30 },
            { header: 'Status', key: 'status', width: 15 },
        ];

        appointmentsRaw.forEach(app => {
            const dateObj = app.appointmentDate || app.date || app.createdAt;
            worksheet.addRow({
                patientName: app.patientName,
                phone: app.phone,
                email: app.email || 'N/A',
                appointmentDate: dateObj ? new Date(dateObj).toLocaleDateString() : 'N/A',
                timeSlot: app.timeSlot || 'N/A',
                serviceType: app.serviceType || 'N/A',
                message: app.message || 'N/A',
                status: app.status
            });
        });

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            'attachment; filename=' + 'appointments.xlsx'
        );

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Export Error:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get recent appointments
// @route   GET /api/admin/recent-appointments
// @access  Private/Admin
exports.getRecentAppointments = async (req, res) => {
    try {
        const appointmentsRaw = await Appointment.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        const appointments = appointmentsRaw.map(app => ({
            ...app,
            appointmentDate: app.appointmentDate || app.date || app.createdAt,
            timeSlot: app.timeSlot || app.preferredTime || ''
        }));

        res.status(200).json({
            success: true,
            data: appointments
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { password } = req.body;

        // Simple mock check
        if (password === (process.env.ADMIN_PASSWORD || 'admin123')) {
            const jwt = require('jsonwebtoken');
            const token = jwt.sign(
                { role: 'admin' },
                process.env.JWT_SECRET || 'secret123',
                { expiresIn: '1d' }
            );

            res.status(200).json({ success: true, token });
        } else {
            res.status(401).json({ success: false, error: 'Invalid credentials' });
        }
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
