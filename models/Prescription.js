const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    vitals: {
        bodyWeight: { type: String }
    },
    notes: {
        type: String
    },
    diagnosis: {
        type: String
    },
    medications: [{
        name: { type: String, required: true },
        frequency: { type: String, required: true },
        duration: { type: String, required: true },
        remarks: { type: String }
    }],
    investigations: {
        type: String
    },
    advice: [{
        type: String
    }],
    followUpDate: {
        type: Date
    }
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);
