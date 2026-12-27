const { z, safeUrl, optionalDate, mediaSchema, stringArray } = require('../middleware/validate');
const { SKILL_CATEGORIES, LEARNING_STATUSES } = require('../models/Skill');
const { EMPLOYMENT_TYPES } = require('../models/Experience');

// ---- Auth ----
const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(160),
  password: z.string().min(1, 'Password is required.').max(200),
});

const updateAccountSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.').max(200),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters long.')
    .max(200),
});

// ---- Profile ----
const profileSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required.').max(120),
  headline: z.string().trim().max(200).optional().default(''),
  shortBio: z.string().trim().max(600).optional().default(''),
  aboutBio: z.string().trim().max(4000).optional().default(''),
  careerInterests: stringArray,
  location: z.string().trim().max(120).optional().default(''),
  availability: z.string().trim().max(120).optional().default(''),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default('')
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid public email address.'),
  phone: z.string().trim().max(40).optional().default(''),
  githubUrl: safeUrl,
  linkedinUrl: safeUrl,
  websiteUrl: safeUrl,
  twitterUrl: safeUrl,
  avatar: mediaSchema,
  highlights: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
      })
    )
    .max(12)
    .optional()
    .default([]),
  isPublished: z.boolean().optional().default(true),
});

// ---- Skill ----
const skillCreateSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required.').max(80),
  category: z.enum(SKILL_CATEGORIES).default('Programming'),
  proficiency: z
    .union([z.number().min(0).max(100), z.null(), z.undefined()])
    .transform((v) => (typeof v === 'number' ? Math.round(v) : null)),
  learningStatus: z.enum(LEARNING_STATUSES).optional().default('Completed'),
  icon: z.string().trim().max(60).optional().default(''),
  order: z.number().int().min(-1000).max(10000).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

const skillUpdateSchema = skillCreateSchema.partial();

// ---- Project ----
const screenshotItemSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((val) => /^https?:\/\//i.test(val), 'Screenshot URL must start with http:// or https://'),
  publicId: z.string().trim().max(260).optional().default(''),
  caption: z.string().trim().max(200).optional().default(''),
});

const projectCreateSchema = z.object({
  title: z.string().trim().min(1, 'Project title is required.').max(140),
  summary: z.string().trim().max(360).optional().default(''),
  description: z.string().trim().min(1, 'Project description is required.').max(8000),
  contributions: stringArray,
  responsibilities: stringArray,
  technologies: stringArray,
  category: z.string().trim().max(80).optional().default(''),
  status: z.enum(['Completed', 'Deployed']).optional().default('Completed'),
  featured: z.boolean().optional().default(false),
  githubUrl: safeUrl,
  liveUrl: safeUrl,
  screenshots: z.array(screenshotItemSchema).max(20).optional().default([]),
  startDate: optionalDate,
  endDate: optionalDate,
  order: z.number().int().min(-1000).max(10000).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

const projectUpdateSchema = projectCreateSchema.partial();

// ---- Certification ----
const certificationCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(160),
  issuer: z.string().trim().min(1, 'Issuing organization is required.').max(140),
  issueDate: optionalDate,
  expiryDate: optionalDate,
  credentialId: z.string().trim().max(120).optional().default(''),
  credentialUrl: safeUrl,
  description: z.string().trim().max(1000).optional().default(''),
  image: mediaSchema,
  order: z.number().int().min(-1000).max(10000).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

const certificationUpdateSchema = certificationCreateSchema.partial();

// ---- Experience ----
const experienceCreateSchema = z.object({
  role: z.string().trim().min(1, 'Role is required.').max(140),
  company: z.string().trim().min(1, 'Company is required.').max(140),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional().default('Internship'),
  location: z.string().trim().max(120).optional().default(''),
  startDate: optionalDate.refine((v) => v !== null, 'Start date is required.'),
  endDate: optionalDate,
  isCurrent: z.boolean().optional().default(false),
  description: z.string().trim().max(2000).optional().default(''),
  highlights: stringArray,
  technologies: stringArray,
  companyUrl: safeUrl,
  order: z.number().int().min(-1000).max(10000).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

const experienceUpdateSchema = experienceCreateSchema.partial();

// ---- Education ----
const yearRangeSchema = z
  .string()
  .trim()
  .max(20)
  .optional()
  .default('')
  .refine((val) => !val || /^\d{4}-\d{4}$/.test(val), 'Year must use YYYY-YYYY format (e.g., 2024-2028).')
  .refine((val) => {
    if (!val) return true;
    const [start, end] = val.split('-').map(Number);
    return end >= start;
  }, 'End year must be greater than or equal to start year.');

const educationCreateSchema = z.object({
  institution: z.string().trim().min(1, 'Institution is required.').max(180),
  degree: z.string().trim().min(1, 'Degree is required.').max(160),
  fieldOfStudy: z.string().trim().max(160).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  year: yearRangeSchema,
  grade: z.string().trim().max(80).optional().default(''),
  description: z.string().trim().max(1500).optional().default(''),
  achievements: stringArray,
  order: z.number().int().min(-1000).max(10000).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

const educationUpdateSchema = educationCreateSchema.partial();

// ---- Resume ----
const resumeFileSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, 'Resume file URL is required.')
    .max(500)
    .refine((val) => /^https?:\/\//i.test(val), 'Resume URL must start with http:// or https://'),
  publicId: z.string().trim().max(260).optional().default(''),
  originalName: z.string().trim().max(200).optional().default(''),
  format: z.string().trim().max(20).optional().default('pdf'),
  bytes: z.number().min(0).optional().default(0),
  resourceType: z.enum(['raw', 'image', 'auto']).optional().default('raw'),
});

const resumeCreateSchema = z.object({
  title: z.string().trim().min(1, 'Resume title is required.').max(140),
  version: z.string().trim().max(40).optional().default(''),
  notes: z.string().trim().max(400).optional().default(''),
  file: resumeFileSchema,
  isActive: z.boolean().optional().default(true),
  isPublished: z.boolean().optional().default(true),
});

const resumeUpdateSchema = resumeCreateSchema.partial();

module.exports = {
  loginSchema,
  updateAccountSchema,
  changePasswordSchema,
  profileSchema,
  skillCreateSchema,
  skillUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  certificationCreateSchema,
  certificationUpdateSchema,
  experienceCreateSchema,
  experienceUpdateSchema,
  educationCreateSchema,
  educationUpdateSchema,
  resumeCreateSchema,
  resumeUpdateSchema,
};
