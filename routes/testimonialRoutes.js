const express = require('express');
const router = express.Router();
const { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } = require('../controllers/testimonialController');
const { protect } = require('../middleware/auth');
const uploadVideo = require('../middleware/uploadVideo');

router.route('/')
    .get(getTestimonials)
    .post(protect, uploadVideo.single('video'), createTestimonial);

router.route('/:id')
    .put(protect, uploadVideo.single('video'), updateTestimonial)
    .delete(protect, deleteTestimonial);

module.exports = router;
