const express = require('express');
const router = express.Router();

const {
    createPrescription,
    getPrescriptionsByPatient,
    getPrescriptionById
} = require('../controllers/prescriptionController');

router.post('/', createPrescription);
router.get('/patient/:patientId', getPrescriptionsByPatient);
router.get('/:id', getPrescriptionById);

module.exports = router;
