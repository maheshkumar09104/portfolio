const mongoose = require('mongoose');

const screenshotSubSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 500 },
    publicId: { type: String, trim: true, maxlength: 260, default: '' },
    caption: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 360,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 8000,
    },
    contributions: {
      type: [String],
      default: [],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    status: {
      type: String,
      enum: ['Completed', 'Deployed'],
      default: 'Completed',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    githubUrl: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    liveUrl: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    screenshots: {
      type: [screenshotSubSchema],
      default: [],
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  }
);

projectSchema.index({ isPublished: 1, featured: -1, order: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
