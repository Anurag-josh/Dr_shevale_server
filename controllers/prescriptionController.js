const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');

// Create new prescription
exports.createPrescription = async (req, res, next) => {
    try {
        const { patient: patientId } = req.body;

        // Ensure patient exists
        const patientExists = await Patient.findById(patientId);
        if (!patientExists) {
            return res.status(404).json({
                success: false,
                error: 'Patient not found'
            });
        }

        const prescription = await Prescription.create(req.body);

        // Update patient's last visited date
        await Patient.findByIdAndUpdate(patientId, { lastVisited: req.body.date || Date.now() });

        res.status(201).json({
            success: true,
            data: prescription
        });
    } catch (error) {
        next(error);
    }
};

// Get all prescriptions for a specific patient
exports.getPrescriptionsByPatient = async (req, res, next) => {
    try {
        const prescriptions = await Prescription.find({ patient: req.params.patientId })
            .sort({ date: -1 })
            .populate('patient', 'name dob phone uhid address city weight');

        res.status(200).json({
            success: true,
            count: prescriptions.length,
            data: prescriptions
        });
    } catch (error) {
        next(error);
    }
};

// Get a single prescription by ID
exports.getPrescriptionById = async (req, res, next) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate('patient', 'name dob phone uhid address city weight');

        if (!prescription) {
            return res.status(404).json({
                success: false,
                error: 'Prescription not found'
            });
        }

        res.status(200).json({
            success: true,
            data: prescription
        });
    } catch (error) {
        next(error);
    }
};
