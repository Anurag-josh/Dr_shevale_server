const Patient = require('../models/Patient');

// ➕ Create Patient
exports.createPatient = async (req, res, next) => {
    try {
        const patient = await Patient.create(req.body);

        res.status(201).json({
            success: true,
            data: patient
        });
    } catch (error) {
        next(error);
    }
};

// 📋 Get All Patients
exports.getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: patients
        });
    } catch (error) {
        console.error("GET Patients Error:", error);
        res.status(500).json({
            success: false,
            error: error.message || 'Server Error'
        });
    }
};

// 🔍 Search Patients
exports.searchPatients = async (req, res, next) => {
    try {
        const { query } = req.query;
        let filter = {};
        if (query) {
            // Search by name or phone or uhid using regex (case-insensitive)
            filter = {
                $or: [
                    { name: { $regex: query, $options: 'i' } },
                    { phone: { $regex: query, $options: 'i' } },
                    { uhid: { $regex: query, $options: 'i' } }
                ]
            };
        }

        const patients = await Patient.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: patients
        });
    } catch (error) {
        next(error);
    }
};

// 👤 Get Single Patient
exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);

        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// ✏️ Update Patient (VERY IMPORTANT for prescription)
exports.updatePatient = async (req, res, next) => {
    try {
        const patient = await Patient.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        next(error);
    }
};

// 🗑️ Delete Patient
exports.deletePatient = async (req, res, next) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id);
        if (!patient) {
            return res.status(404).json({ success: false, error: 'Patient not found' });
        }
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};