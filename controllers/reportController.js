const ReportMessage = require('../models/ReportMessage');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Cloudinary Config (using placeholders as credentials are missing)
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// @desc    Send a report/message
// @route   POST /api/reports/send
// @access  Private (Admin)
exports.sendReport = async (req, res, next) => {
    try {
        const { appointmentId, messageText, patientId } = req.body;
        console.log('Sending report for appointment:', appointmentId);

        let fileUrl = '';
        let fileType = 'none';
        let fileName = '';

        if (req.file) {
            console.log('File detected:', req.file.originalname, req.file.mimetype);
            // Upload to Cloudinary
            const isPdf = req.file.mimetype.includes('pdf');
            const result = await cloudinary.uploader.upload(req.file.path, {
                resource_type: isPdf ? 'raw' : 'auto',
                folder: 'reports',
                access_mode: 'public'
            });

            console.log('Cloudinary upload result:', result.secure_url);

            fileUrl = result.secure_url;
            fileType = req.file.mimetype.includes('pdf') ? 'pdf' : 'image';
            fileName = req.file.originalname;

            // Delete file from local storage
            fs.unlinkSync(req.file.path);
        }

        const reportData = {
            appointmentId,
            sender: 'admin',
            messageText,
            fileUrl,
            fileType,
            fileName
        };

        // Only add patientId if it's a valid Mongo ID string
        if (patientId && patientId.match(/^[0-9a-fA-F]{24}$/)) {
            reportData.patientId = patientId;
        }

        const report = await ReportMessage.create(reportData);
        console.log('Report saved successfully:', report._id);

        res.status(201).json({
            success: true,
            data: report
        });
    } catch (error) {
        console.error('Error sending report:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Server Error'
        });
    }
};

// @desc    Get all reports for an appointment
// @route   GET /api/reports/:appointmentId
// @access  Private
exports.getReports = async (req, res, next) => {
    try {
        const reports = await ReportMessage.find({
            appointmentId: req.params.appointmentId
        }).sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};
