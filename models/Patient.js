const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Patient name is required'],
        trim: true
    },
    dob: {
        type: Date,
        required: [true, 'Date of birth is required']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other']
    },
    phone: {
        type: String,
        trim: true
    },
    uhid: {
        type: String,
        trim: true
    },
    weight: {
        type: String,
        trim: true
    },
    address: {
        type: String,
        trim: true
    },
    city: {
        type: String,
        trim: true
    },
    lastVisited: {
        type: Date
    },
    currentPrescription: {
        type: String   // simple text (or later upgrade to file/image)
    }
}, { timestamps: true });

module.exports = mongoose.model('Patient', PatientSchema);