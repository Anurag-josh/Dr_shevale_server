const Enquiry = require('../models/Enquiry');

// @desc    Submit new enquiry
// @route   POST /api/enquiries
// @access  Public
exports.submitEnquiry = async (req, res, next) => {
    try {
        const enquiry = await Enquiry.create(req.body);
        res.status(201).json({
            success: true,
            data: enquiry,
            message: 'Your enquiry has been submitted! We will get back to you soon.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all enquiries (Optional, for admin use)
// @route   GET /api/enquiries
// @access  Private (In a full app)
exports.getEnquiries = async (req, res, next) => {
    try {
        const enquiries = await Enquiry.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: enquiries.length,
            data: enquiries
        });
    } catch (error) {
        next(error);
    }
};
