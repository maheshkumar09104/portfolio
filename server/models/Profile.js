const mongoose = require('mongoose');

const mediaSubSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const highlightSubSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, required: true, maxlength: 80 },
    value: { type: String, trim: true, required: true, maxlength: 40 },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      enum: ['primary'],
      default: 'primary',
      unique: true,
      immutable: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 120,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    shortBio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    aboutBio: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    careerInterests: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    availability: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 160,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    githubUrl: { type: String, trim: true, maxlength: 300, default: '' },
    linkedinUrl: { type: String, trim: true, maxlength: 300, default: '' },
    websiteUrl: { type: String, trim: true, maxlength: 300, default: '' },
    twitterUrl: { type: String, trim: true, maxlength: 300, default: '' },
    avatar: { type: mediaSubSchema, default: () => ({ url: '', publicId: '' }) },
    highlights: { type: [highlightSubSchema], default: [] },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'profiles',
  }
);

module.exports = mongoose.model('Profile', profileSchema);
