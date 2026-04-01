const Medicine = require('../models/Medicine');

// @desc    Search medicines matching query
// @route   GET /api/medicines/search?q=
// @access  Public/Admin
exports.searchMedicines = async (req, res, next) => {
    try {
        const query = req.query.q;
        
        if (!query) {
            return res.status(200).json({ success: true, data: [] });
        }

        const regex = new RegExp(query, 'i');
        
        // Match genericName, shortName, brands, or category
        const medicines = await Medicine.find({
            $or: [
                { genericName: regex },
                { shortName: regex },
                { brands: regex },
                { category: regex }
            ]
        }).limit(10);

        res.status(200).json({
            success: true,
            count: medicines.length,
            data: medicines
        });
    } catch (error) {
        console.error('Search medicines error:', error);
        res.status(500).json({ success: false, error: 'Failed to search medicines' });
    }
};

// @desc    Add a new medicine
// @route   POST /api/medicines/add
// @access  Public/Admin
exports.addMedicine = async (req, res, next) => {
    try {
        const { genericName, shortName, brands, category, commonDoses, form, usage, isCombination } = req.body;

        // Prevent duplicate exact match on genericName
        const existing = await Medicine.findOne({ 
            genericName: { $regex: new RegExp(`^${genericName}$`, 'i') } 
        });
        
        if (existing) {
            return res.status(400).json({ 
                success: false, 
                error: 'Medicine with this generic name already exists' 
            });
        }

        // Handle string manipulation if passed as comma separated for brands and doses (frontend handles it too)
        const parsedBrands = typeof brands === 'string' ? brands.split(',').map(b => b.trim()).filter(b=>b) : (brands || []);
        const parsedDoses = typeof commonDoses === 'string' ? commonDoses.split(',').map(d => d.trim()).filter(d=>d) : (commonDoses || []);

        const medicine = await Medicine.create({
            genericName,
            shortName,
            brands: parsedBrands,
            category,
            commonDoses: parsedDoses,
            form: form || [],
            usage,
            isCombination: isCombination || false
        });

        res.status(201).json({
            success: true,
            data: medicine
        });
    } catch (error) {
        console.error('Add medicine error:', error);
        res.status(500).json({ success: false, error: 'Failed to add medicine' });
    }
};
