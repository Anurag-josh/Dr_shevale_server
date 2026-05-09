const Testimonial = require('../models/Testimonial');
const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// @desc    Get all testimonials
// @route   GET /api/testimonials
// @access  Public
exports.getTestimonials = async (req, res, next) => {
    try {
        const testimonials = await Testimonial.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: testimonials.length, data: testimonials });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new testimonial
// @route   POST /api/testimonials
// @access  Private/Admin
exports.createTestimonial = async (req, res, next) => {
    try {
        // req.file comes from multer
        const testimonialData = { ...req.body };

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                resource_type: 'video',
                folder: 'testimonials'
            });
            testimonialData.video = result.secure_url;
            
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
        } else if (!req.body.video) {
             return res.status(400).json({ success: false, error: 'Please upload a video file' });
        }

        const testimonial = await Testimonial.create(testimonialData);
        res.status(201).json({ success: true, data: testimonial });
    } catch (error) {
        next(error);
    }
};

// @desc    Update testimonial
// @route   PUT /api/testimonials/:id
// @access  Private/Admin
exports.updateTestimonial = async (req, res, next) => {
    try {
        let testimonial = await Testimonial.findById(req.params.id);

        if (!testimonial) {
            return res.status(404).json({ success: false, error: 'Testimonial not found' });
        }

        const testimonialData = { ...req.body };
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                resource_type: 'video',
                folder: 'testimonials'
            });
            testimonialData.video = result.secure_url;
            
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            // Delete old local video if necessary
            if (testimonial.video && testimonial.video.startsWith('/uploads/videos/')) {
                const oldPath = path.join(__dirname, '..', testimonial.video);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
        }

        testimonial = await Testimonial.findByIdAndUpdate(req.params.id, testimonialData, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: testimonial });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private/Admin
exports.deleteTestimonial = async (req, res, next) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);

        if (!testimonial) {
            return res.status(404).json({ success: false, error: 'Testimonial not found' });
        }
        
        // Remove video file
        if (testimonial.video && testimonial.video.startsWith('/uploads/videos/')) {
            const videoPath = path.join(__dirname, '..', testimonial.video);
            if (fs.existsSync(videoPath)) {
                fs.unlinkSync(videoPath);
            }
        }

        await testimonial.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};
