const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      maxlength: 180,
    },
    degree: {
      type: String,
      required: [true, 'Degree is required'],
      trim: true,
      maxlength: 160,
    },
    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    year: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
      validate: {
        validator(val) {
          if (!val) return true;
          if (!/^\d{4}-\d{4}$/.test(val)) return false;
          const [start, end] = val.split('-').map(Number);
          return end >= start;
        },
        message: 'Year must use YYYY-YYYY format (e.g., 2024-2028) with end year >= start year',
      },
    },
    // Legacy fields preserved for backward compatibility with existing records
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    grade: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    achievements: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'educations',
  }
);

educationSchema.index({ isPublished: 1, order: 1, year: -1, startDate: -1 });

module.exports = mongoose.model('Education', educationSchema);
