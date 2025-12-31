/**
 * Application-wide constants
 * Centralized location for all magic strings and configuration values
 */

// Drawing Status Constants
export const DRAWING_STATUS = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

// User Role Constants
export const USER_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  DESIGNER: 'DESIGNER',
  COLLABORATOR: 'COLLABORATOR'
};

// Fitting Sex Constants
export const FITTING_SEX = {
  MALE: 'MALE',
  FEMALE: 'FEMALE'
};

// Coverage Type Constants
export const COVERAGE_TYPE = {
  FULL: 'FULL',
  CUSTOM: 'CUSTOM'
};

// Sleeve Reference Constants
export const SLEEVE_REFERENCE = {
  END_A: 'END_A',
  END_B: 'END_B'
};

// Hose Source Constants
export const HOSE_SOURCE = {
  MANUAL: 'MANUAL',
  IMPORTED: 'IMPORTED'
};

// Length Unit Constants
export const LENGTH_UNIT = {
  MM: 'mm',
  INCH: 'inch'
};

// Field Mapping Options
export const FIELD_MAPPING_OPTIONS = {
  CODE: 'code',
  NAME: 'name',
  DESCRIPTION: 'description'
};

// Part Name Placeholders
export const PART_NAME_PLACEHOLDERS = {
  DASH: '[DASH]',
  TYPE: '[TYPE]',
  ENDA: '[ENDA]',
  ENDB: '[ENDB]',
  LENGTH: '[LENGTH]',
  ABRASION: '[ABRASION]',
  PHASE: '[PHASE]'
};

// Default Part Name Format
export const DEFAULT_PART_NAME_FORMAT = 'HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm';

// LocalStorage Keys
export const STORAGE_KEYS = {
  USERS: 'users',
  CURRENT_USER: 'currentUser',
  DASH_SIZES: 'dashSizes',
  HOSE_TYPES: 'hoseTypes',
  FITTING_STANDARDS: 'fittingStandards',
  FITTING_SHAPES: 'fittingShapes',
  SLEEVE_TYPES: 'sleeveTypes',
  TAG_OPTIONS: 'tagOptions',
  ABRASION_OPTIONS: 'abrasionOptions',
  FIELD_MAPPINGS: 'fieldMappings',
  PART_NAME_FORMAT: 'partNameFormat',
  APPROVED_HOSES: 'approvedHoses',
  HOSE_DRAWINGS: 'hoseDrawings'
};

// Password Validation Rules
export const PASSWORD_RULES = {
  MIN_LENGTH: 8,
  REQUIRE_UPPERCASE: true,
  REQUIRE_LOWERCASE: true,
  REQUIRE_NUMBER: true,
  REQUIRE_SPECIAL_CHAR: true,
  SPECIAL_CHARS: '!@#$%^&*'
};

// Bcrypt Configuration
export const BCRYPT_CONFIG = {
  SALT_ROUNDS: 10
};

// Validation Messages
export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  PASSWORD_TOO_SHORT: `Password must be at least ${PASSWORD_RULES.MIN_LENGTH} characters`,
  PASSWORD_REQUIRE_UPPERCASE: 'Password must contain at least one uppercase letter',
  PASSWORD_REQUIRE_LOWERCASE: 'Password must contain at least one lowercase letter',
  PASSWORD_REQUIRE_NUMBER: 'Password must contain at least one number',
  PASSWORD_REQUIRE_SPECIAL: 'Password must contain at least one special character',
  USERNAME_EXISTS: 'Username already exists',
  INVALID_CREDENTIALS: 'Invalid username or password'
};

// Phase Angle Constraints
export const PHASE_ANGLE = {
  MIN: 0,
  MAX: 360
};

// Fitting Shapes
export const FITTING_SHAPES = {
  STRAIGHT: 'STRAIGHT',
  ANGLE_45: '45',
  ANGLE_90: '90'
};

// File Upload Constraints
export const FILE_UPLOAD = {
  EXCEL_EXTENSIONS: ['.xlsx', '.xls'],
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_MIME_TYPES: [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ]
};

// Custom Events
export const CUSTOM_EVENTS = {
  CONFIG_UPDATED: 'configUpdated',
  DASHBOARD_REFRESH: 'dashboardRefresh',
  LOCAL_STORAGE_CHANGE: 'localStorageChange'
};

// Permissions
export const PERMISSIONS = {
  USER_MANAGEMENT: 'user-management',
  ADMIN_SETTINGS: 'admin-settings',
  IMPORT_EXCEL: 'import-excel',
  APPROVE_DRAWINGS: 'approve-drawings',
  DELETE_USERS: 'delete-users'
};

// Module Names
export const MODULES = {
  DASHBOARD: 'dashboard',
  LIBRARY: 'library',
  DRAWINGS: 'drawings',
  TEMPLATES: 'templates',
  INVENTORY: 'inventory',
  PRICING: 'pricing',
  REPORTS: 'reports',
  ADMIN: 'admin',
  USER_MANAGEMENT: 'user-management',
  HOSE_CONFIG: 'hose-config' // New module for creating drawings
};

// HTTP Status Codes (for future API integration)
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  STORAGE: 'ISO', // ISO 8601
  DATETIME: 'MMM DD, YYYY HH:mm:ss'
};

// Default Values
export const DEFAULTS = {
  FITTING_SEX: FITTING_SEX.FEMALE,
  USE_SAME_SIZE: true,
  PHASE_ANGLE: '',
  LENGTH_UNIT: LENGTH_UNIT.MM,
  HAS_ABRASION: false,
  SLEEVES: [],
  FIELD_MAPPINGS: {
    TYPE: FIELD_MAPPING_OPTIONS.CODE,
    ENDA: FIELD_MAPPING_OPTIONS.CODE,
    ENDB: FIELD_MAPPING_OPTIONS.CODE,
    ABRASION: FIELD_MAPPING_OPTIONS.CODE
  }
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  INVALID_FILE_TYPE: 'Invalid file type. Please select a valid file.',
  FILE_TOO_LARGE: 'File size exceeds maximum allowed size.',
  GENERIC_ERROR: 'An error occurred. Please try again.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  USER_CREATED: 'User created successfully!',
  USER_UPDATED: 'User updated successfully!',
  DRAWING_SAVED: 'Drawing saved successfully!',
  DRAWING_APPROVED: 'Drawing approved successfully!',
  DRAWING_REJECTED: 'Drawing rejected successfully!',
  SETTINGS_SAVED: 'Settings saved successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!'
};
