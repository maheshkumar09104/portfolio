export function formatDate(dateString, options = { month: 'short', year: 'numeric' }) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

export function formatDateRange(startDate, endDate, isCurrent = false) {
  const start = formatDate(startDate);
  const end = isCurrent ? 'Present' : formatDate(endDate);
  if (start && end) return `${start} — ${end}`;
  if (start) return start;
  if (end) return end;
  return '';
}

export const YEAR_RANGE_REGEX = /^\d{4}-\d{4}$/;

export function validateYearRange(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (!YEAR_RANGE_REGEX.test(trimmed)) {
    return 'Use YYYY-YYYY format (e.g., 2024-2028).';
  }
  const [start, end] = trimmed.split('-').map(Number);
  if (end < start) {
    return 'End year must be greater than or equal to start year.';
  }
  return '';
}

export function formatEducationYear(edu) {
  if (!edu) return '';
  if (edu.year && String(edu.year).trim()) {
    return String(edu.year).trim();
  }
  // Graceful fallback for legacy records saved with startDate/endDate
  const getYear = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    return Number.isNaN(d.getTime()) ? '' : String(d.getUTCFullYear());
  };
  const start = getYear(edu.startDate);
  const end = edu.isCurrent ? 'Present' : getYear(edu.endDate);
  if (start && end) return `${start}-${end}`;
  return start || end || '';
}

export function toDateInputValue(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let val = Number(bytes);
  let i = 0;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i += 1;
  }
  return `${val.toFixed(val < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}

export function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'DP';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function splitLines(text) {
  if (!text) return [];
  return String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function splitCommaList(text) {
  if (!text) return [];
  return String(text)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const SKILL_CATEGORIES = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'Cloud',
  'Tools',
  'Other',
];

export const LEARNING_STATUSES = ['Not Started', 'In Progress', 'Completed'];

export const PROJECT_STATUSES = ['Completed', 'Deployed'];

export const EMPLOYMENT_TYPES = [
  'Internship',
  'Full-time',
  'Part-time',
  'Contract',
  'Freelance',
  'Open Source',
];
