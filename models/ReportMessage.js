const mongoose = require('mongoose');

const ReportMessageSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Assuming there's a User model for patients, or just store String if not
        required: false // Making it optional for now if we only track by appointmentId
    },
    appointmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        required: [true, 'Appointment ID is required']
    },
    sender: {
        type: String,
        enum: ['admin', 'patient'],
        default: 'admin'
    },
    messageText: {
        type: String,
        trim: true,
        maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    fileUrl: {
        type: String,
        trim: true
    },
    fileType: {
        type: String,
        enum: ['pdf', 'image', 'none'],
        default: 'none'
    },
    fileName: {
        type: String,
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.model('ReportMessage', ReportMessageSchema);
