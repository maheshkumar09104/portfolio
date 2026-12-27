const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resume title is required'],
      trim: true,
      maxlength: 140,
      default: 'Latest Resume',
    },
    version: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    file: {
      url: { type: String, required: [true, 'Resume file URL is required'], trim: true, maxlength: 500 },
      publicId: { type: String, trim: true, maxlength: 260, default: '' },
      originalName: { type: String, trim: true, maxlength: 200, default: '' },
      format: { type: String, trim: true, maxlength: 20, default: 'pdf' },
      bytes: { type: Number, default: 0 },
      resourceType: { type: String, enum: ['raw', 'image', 'auto'], default: 'raw' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'resumes',
  }
);

resumeSchema.index({ isPublished: 1, isActive: -1, updatedAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);
