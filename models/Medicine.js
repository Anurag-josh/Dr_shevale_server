const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
  genericName: {
    type: String,
    required: [true, 'Generic name is required'],
    trim: true,
  },
  shortName: {
    type: String,
    trim: true,
  },
  brands: {
    type: [String],
    default: []
  },
  category: {
    type: String,
    trim: true
  },
  commonDoses: {
    type: [String],
    default: []
  },
  form: {
    type: [String],
    default: []
  },
  usage: {
    type: String,
    trim: true
  },
  isCombination: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Create indexes for faster searching
MedicineSchema.index({ genericName: 'text', shortName: 'text', brands: 'text', category: 'text' });

module.exports = mongoose.model('Medicine', MedicineSchema);
