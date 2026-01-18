export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  REGISTRAR: 'registrar',
  IT_SUPPORT: 'it_support',
  FINANCE_OFFICER: 'finance_officer'
};

export const PERMISSIONS = {
  CREATE_USERS: 'create_users',
  UPDATE_USERS: 'update_users',
  DELETE_USERS: 'delete_users',
  VIEW_ALL_USERS: 'view_all_users',

  
  CREATE_REQUESTS: 'create_requests',
  VIEW_OWN_REQUESTS: 'view_own_requests',
  VIEW_ALL_REQUESTS: 'view_all_requests',
  UPDATE_REQUESTS: 'update_requests',
  APPROVE_REQUESTS: 'approve_requests',
  REJECT_REQUESTS: 'reject_requests',
  ASSIGN_REQUESTS: 'assign_requests',

  // Payment Management
  INITIATE_PAYMENTS: 'initiate_payments',
  UPLOAD_PAYMENT_PROOF: 'upload_payment_proof',
  APPROVE_PAYMENTS: 'approve_payments',
  VIEW_PAYMENT_REPORTS: 'view_payment_reports',

  // Academic Management
  MANAGE_TRANSCRIPTS: 'manage_transcripts',
  MANAGE_GRADES: 'manage_grades',
  MANAGE_REGISTRATION: 'manage_registration',
  APPROVE_ACADEMIC_REQUESTS: 'approve_academic_requests',

  // Department Management
  MANAGE_DEPARTMENT_REQUESTS: 'manage_department_requests',
  VIEW_DEPARTMENT_REPORTS: 'view_department_reports',

  // Library Management
  MANAGE_LIBRARY_RESOURCES: 'manage_library_resources',
  ISSUE_BOOKS: 'issue_books',
  MANAGE_LIBRARY_REQUESTS: 'manage_library_requests',

  // IT Management
  MANAGE_IT_REQUESTS: 'manage_it_requests',
  RESET_PASSWORDS: 'reset_passwords',
  MANAGE_SYSTEM_ACCESS: 'manage_system_access',

  // Facilities Management
  MANAGE_MAINTENANCE_REQUESTS: 'manage_maintenance_requests',
  APPROVE_FACILITIES_REQUESTS: 'approve_facilities_requests',

  // Security Management
  VIEW_SECURITY_LOGS: 'view_security_logs',
  MANAGE_SECURITY_REQUESTS: 'manage_security_requests',

  // System Administration
  MANAGE_SYSTEM_SETTINGS: 'manage_system_settings',
  VIEW_SYSTEM_REPORTS: 'view_system_reports',
  MANAGE_BACKUPS: 'manage_backups'
};

export const ROLE_PERMISSIONS = {
  [ROLES.STUDENT]: [
    PERMISSIONS.CREATE_REQUESTS,
    PERMISSIONS.VIEW_OWN_REQUESTS,
    PERMISSIONS.INITIATE_PAYMENTS,
    PERMISSIONS.UPLOAD_PAYMENT_PROOF,
  ],

  [ROLES.ADMIN]: Object.values(PERMISSIONS), // All permissions

  [ROLES.REGISTRAR]: [
    PERMISSIONS.VIEW_ALL_USERS,
    PERMISSIONS.UPDATE_USERS,
    PERMISSIONS.VIEW_ALL_REQUESTS,
    PERMISSIONS.UPDATE_REQUESTS,
    PERMISSIONS.APPROVE_REQUESTS,
    PERMISSIONS.REJECT_REQUESTS,
    PERMISSIONS.ASSIGN_REQUESTS,
    PERMISSIONS.MANAGE_TRANSCRIPTS,
    PERMISSIONS.MANAGE_GRADES,
    PERMISSIONS.MANAGE_REGISTRATION,
    PERMISSIONS.APPROVE_ACADEMIC_REQUESTS,
    PERMISSIONS.APPROVE_PAYMENTS,
    PERMISSIONS.VIEW_PAYMENT_REPORTS,
    PERMISSIONS.VIEW_SYSTEM_REPORTS,
  ],

  [ROLES.IT_SUPPORT]: [
    PERMISSIONS.MANAGE_IT_REQUESTS,
    PERMISSIONS.RESET_PASSWORDS,
    PERMISSIONS.MANAGE_SYSTEM_ACCESS,
    PERMISSIONS.VIEW_ALL_REQUESTS,
    PERMISSIONS.UPDATE_REQUESTS,
    PERMISSIONS.APPROVE_REQUESTS,
  ],

  [ROLES.FINANCE_OFFICER]: [
    PERMISSIONS.APPROVE_PAYMENTS,
    PERMISSIONS.VIEW_PAYMENT_REPORTS,
    PERMISSIONS.VIEW_ALL_REQUESTS,
    PERMISSIONS.UPDATE_REQUESTS,
    PERMISSIONS.APPROVE_REQUESTS,
    PERMISSIONS.MANAGE_DEPARTMENT_REQUESTS,
  ],
};

export const ROLE_HIERARCHY = {
  [ROLES.ADMIN]: 10,           // Highest level - System Administration
  [ROLES.REGISTRAR]: 9,        // Academic Records & Registration
  [ROLES.FINANCE_OFFICER]: 8,  // Financial Operations
  [ROLES.IT_SUPPORT]: 7,       // Technical Support
  [ROLES.STUDENT]: 1,          // Basic access only
};

export const REQUEST_CATEGORIES = {
  ACADEMIC: ['transcript', 'grade_report', 'registration', 'course_change'],
  FINANCIAL: ['fee_payment', 'refund', 'scholarship'],
  TECHNICAL: ['password_reset', 'email_setup', 'wifi_access', 'software_install'],
  LIBRARY: ['book_request', 'library_access', 'research_materials'],
  FACILITIES: ['room_booking', 'maintenance', 'equipment_request'],
  ADMINISTRATIVE: ['id_card', 'certificate', 'verification_letter'],
  COUNSELING: ['academic_advising', 'personal_counseling', 'career_guidance'],
  SECURITY: ['access_card', 'lost_found', 'security_concern'],
};

export const DEPARTMENT_ROUTING = {
  // Maps request types to responsible roles for DMU Service Hub
  transcript: [ROLES.REGISTRAR],
  grade_report: [ROLES.REGISTRAR],
  registration: [ROLES.REGISTRAR],
  course_change: [ROLES.REGISTRAR],
  password_reset: [ROLES.IT_SUPPORT],
  email_setup: [ROLES.IT_SUPPORT],
  wifi_access: [ROLES.IT_SUPPORT],
  software_install: [ROLES.IT_SUPPORT],
  fee_payment: [ROLES.FINANCE_OFFICER],
  refund: [ROLES.FINANCE_OFFICER],
  scholarship: [ROLES.FINANCE_OFFICER],
};

export const APPROVAL_WORKFLOWS = {
  // Define multi-step approval processes
  transcript: {
    steps: [
      { role: ROLES.REGISTRAR, action: 'review' },
      { role: ROLES.DEPARTMENT_HEAD, action: 'approve' },
    ]
  },
  grade_report: {
    steps: [
      { role: ROLES.DEPARTMENT_HEAD, action: 'approve' },
    ]
  },
  maintenance: {
    steps: [
      { role: ROLES.MAINTENANCE, action: 'assess' },
      { role: ROLES.ADMIN, action: 'approve_budget' },
    ]
  },
};
