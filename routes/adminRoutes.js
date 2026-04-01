const express = require('express');
const router = express.Router();
const {
    getDashboardStats,
    getRecentAppointments,
    getAllAppointments,
    updateAppointmentStatus,
    deleteAppointment,
    exportAppointments,
    login
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');

// Public route
router.post('/login', login);

// Protect all routes below
router.use(protect);

// For now, these are public or we handle auth later as requested in requirement "Check JWT token"
router.get('/dashboard-stats', getDashboardStats);
router.get('/recent-appointments', getRecentAppointments);
router.get('/appointments', getAllAppointments);
router.put('/appointments/:id/status', updateAppointmentStatus);
router.delete('/appointments/:id', deleteAppointment);
router.get('/appointments/export', exportAppointments);

module.exports = router;
