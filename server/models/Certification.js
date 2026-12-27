const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Certification title is required'],
      trim: true,
      maxlength: 160,
    },
    issuer: {
      type: String,
      required: [true, 'Issuing organization is required'],
      trim: true,
      maxlength: 140,
    },
    issueDate: {
      type: Date,
      default: null,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    credentialId: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    credentialUrl: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    image: {
      url: { type: String, trim: true, maxlength: 500, default: '' },
      publicId: { type: String, trim: true, maxlength: 260, default: '' },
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
    collection: 'certifications',
  }
);

certificationSchema.index({ isPublished: 1, order: 1, issueDate: -1 });

module.exports = mongoose.model('Certification', certificationSchema);
