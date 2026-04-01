const express = require('express');
const { searchMedicines, addMedicine } = require('../controllers/medicineController');

const router = express.Router();

router.get('/search', searchMedicines);
router.post('/add', addMedicine);

module.exports = router;
