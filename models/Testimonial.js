const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    designation: {
        type: String,
        required: [true, 'Please add a designation']
    },
    video: {
        type: String,
        required: [true, 'Please add a video URL']
    },
    thumbnail: {
        type: String
    },
    rating: {
        type: Number,
        required: [true, 'Please add a rating'],
        min: 1,
        max: 5
    },
    quote: {
        type: String,
        required: [true, 'Please add a quote']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Testimonial', testimonialSchema);
