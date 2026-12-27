const mongoose = require('mongoose');

const SKILL_CATEGORIES = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'Cloud',
  'Tools',
  'Other',
];

const LEARNING_STATUSES = ['Not Started', 'In Progress', 'Completed'];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      required: [true, 'Skill category is required'],
      default: 'Programming',
    },
    // Optional: public portfolio displays proficiency ONLY when explicitly provided (non-null)
    proficiency: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    learningStatus: {
      type: String,
      enum: LEARNING_STATUSES,
      default: 'Completed',
    },
    icon: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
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
    collection: 'skills',
  }
);

skillSchema.index({ isPublished: 1, category: 1, order: 1, name: 1 });

module.exports = mongoose.model('Skill', skillSchema);
module.exports.SKILL_CATEGORIES = SKILL_CATEGORIES;
module.exports.LEARNING_STATUSES = LEARNING_STATUSES;
