const express = require('express');
const router = express.Router();

const {
    createPatient,
    getPatients,
    getPatientById,
    updatePatient,
    searchPatients,
    deletePatient
} = require('../controllers/patientController');

router.post('/', createPatient);
router.get('/', getPatients);
router.get('/search', searchPatients);
router.get('/:id', getPatientById);
router.put('/:id', updatePatient); // 🔥 important
router.delete('/:id', deletePatient);

module.exports = router;