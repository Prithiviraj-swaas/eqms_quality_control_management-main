/**
 *Classification : Confidential
 **/
export default {
  APPLICATION_NAME: 'EQMS_QUALITY_CONTROL_MANAGEMENT',
  MODULE_NAME: 'EQMS_QUALITY_CONTROL_MANAGEMENT',
  MODULE: ['sanity-specification-checklist', 'form-a-team'],
  PRISMA: 'prisma',
  PROCESS: [],
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
    UNPROCESSABLE: 422,
    DATA_CONFLICT: 409,
    METHOD_NOT_ALLOWED: 405,
    NO_CONTENT: 204,
    PARTIAL_SUCCESS: 206
  },
  RESPONSE_STATUS: {
    SUCCESS: 'success',
    ERROR: 'error'
  },
  SUCCESS_MESSAGES: {
    PING_SERVER: 'Ping Success!',
    DATABASE_CONNECTION_SUCCESS: 'Connected to the database successfully Local',
    DATABASE_CONNECTION_SUCCESS_DEV:
      'Connected to the database successfully dev'
  },
  STATUS_VALUE: {
    ACTIVE: 1,
    INACTIVE: 0
  },
  STATUS_SLUG: {
    ACTIVE_SLUG: 'active',
    INACTIVE_SLUG: 'inactive'
  },
  DB_CONSTANTS: {
    ACTIVE_RECORD: 1,
    INACTIVE_RECORD: 0,
    BASE_VERSION: 1.0
  },
  VALIDATION_DEFAULTS: {
    IS_REQUIRED: true,
    IS_OPTIONAL: false
  },
  DATABASE_SELECT: {
    INCLUDE: true,
    EXCLUDE: false
  },
  ORDER: {
    ASC: 'asc',
    DESC: 'desc'
  },
  ERROR_MESSAGES: {
    UNEXPECTED_ERROR: 'Unexpected Error',
    INVALID_API_URL: 'Invalid API URL',
    INVALID_INPUT: 'Invalid input provided',
    FORBIDDEN_ACCESS: 'forbidden-access',
    SEND_RESPONSE_ERROR: 'Error occurred while sending response',
    DATABASE_CONNECTION_ERROR: 'Database connection error',
    RECORD_NOT_FOUND: 'No records found to delete.',
    PARAMETER_MISSING: 'Required parameters missing',
    STATUS_INVALID: 'STATUS_REQUIRED',
    NO_RECORD_FOUND: 'No records found.',
    UNSUPPORTED_HTTP_METHOD: 'Unsupported Http Method',
    COMMON_RESPONSE: ['quality-control'],
    CORS_NOT_ALLOWED: 'Not allowed by CORS',
    CORS_ORIGIN_NOT_CONFIGURED:
      'CORS_ORIGIN must be configured with at least one valid origin. Please set the CORS_ORIGIN environment variable.',
    UNPROCESSED_DATA: 'unprocessable data',
    INTERNAL_COMMUNICATION_ERROR: 'Internal API communication Error',
    DATABASE_ERROR: 'Database Error',
    METHOD_NOT_IMPLEMENTED: 'Method not implemented',
    DATABASE_HOST_NOT_FOUND: 'getaddrinfo ENOTFOUND',
    DATABASE_ETIMEDOUT: 'connect ETIMEDOUT',
    INTERNAL_SERVER_ERROR: 'Internal Server Error',
    ISSUE_IN_PROCEDURE: 'PROCEDURE',
    INTERNET_ISSUE: 'read ECONNRESET',
    FAILURE: 'FAILURE',
    UNAUTHORIZED_ACCESS: 'Unauthorized Access',
    VERIFICATION_FAILED: 'Token verification failed',
    FILE_TYPE_NOT_ALLOW: 'File type not allowed'
  },
  CONDITIONS: {
    EMPTY_ARRAY_LENGTH: 0,
    STATUS_VALIDATOR: ['0', '1']
  },
  INDEXES: {
    ZERO: 0,
    ONE: 1
  },
  DECIMAL: {
    FLOAT_ONE: 1.0,
    FLOAT_ZERO_ONE: 0.1
  },
  VALIDATION_FIELDS: {
    TENANT_KEY: 'tenant_key',
    ENTITY_ID: 'entity_id',
    ORGANIZATION_ID: 'org_id',
    ROLE_ID: 'role_id'
  },
  VALIDATION_MESSAGES: {
    ENTITY_ID: {
      EMPTY: 'ENTITY_ID_EMPTY',
      INVALID: 'ENTITY_ID_INVALID'
    },
    TENANT_KEY: {
      EMPTY: 'TENANT_KEY_EMPTY',
      INVALID: 'TENANT_KEY_INVALID'
    },
    ORGANIZATION_ID: {
      EMPTY: 'ORG_ID_EMPTY',
      INVALID: 'ORG_ID_INVALID'
    },
    ROLE_ID: {
      EMPTY: 'ROLE_ID_EMPTY',
      INVALID: 'ROLE_ID_INVALID'
    },
    RBAC_TOKEN: {
      EMPTY: 'RBAC token empty'
    }
  },
  MESSAGE_CONFIG: {
    APP_NAME: 'quality-control-management',
    SPACE_REGEX: / /g,
    SPACE_REPLACEMENT: '-',
    EQUALS_TO: '=',
    JOIN_SEPARATOR: '_',
    APPLICATION_NAME: ['quality-control-management'],
    MODULE: [
      'goods-inward',
      'non-conformance-details',
      'sanity-specification-checklist',
      'incoming-inspection',
      'inspection-hardware-result',
      'inspection-specification',
      'inspection-software-result',
      'failure-type',
      'equipment-item',
      'equipment-calibration',
      'initiate-inspection',
      'sanity-check-inspection',
      'form-a-team'
    ],
    PROCESS: ['insert', 'list', 'view', 'update', 'delete', 'upsert']
  },
  FILE: {
    FILE_SIZE: 5 * 1024 * 1024, // 5MB
    FILE_TYPES: /jpeg|jpg|png|pdf|csv|doc|docx|xls|xlsx|ppt|pptx|txt|rtf|md/,
    FILES_KEY: 'documents_to_create',
    MAX_FILES: 10,
    INPUT_FIELDS: {
      STATUS: 'status',
      FILES: 'files',
      META_DATA: 'meta_data',
      UPDATE_META_DATA: 'file_meta_data'
    }
  },
  DB_CONSTANT: {
    ACTIVE_RECORD: 1,
    INACTIVE_RECORD: 0,
    BASE_VERSION: 1.0
  },
  SUB_MODULE: {
    COMMON_PROCESS: {
      INSERT: 'insert',
      FETCH: 'fetch',
      UPDATE: 'update',
      DELETE: 'delete',
      UPSERT: 'upsert'
    }
  },
  DATATYPES: {
    NUMBER: 'number',
    STRING: 'string',
    BOOLEAN: 'boolean',
    DATE: 'date',
    ARRAY: 'array',
    OBJECT: 'object',
    EMAIL: 'email'
  },
  BOOLEAN: {
    TRUE: true,
    false: false
  },
  TENANT_SECRET_KEY: 'EQMS-DEV-TENANT-',
  CACHE: {
    CACHE_PREFIX: 'TENANT-',
    NODE_CACHE: 'node cache',
    REDIS_CACHE: 'redis',
    EXPIRY_TIME: 86400,
    CHECK_PERIOD: 3600
  },
  DB_CONFIG: {
    DEFAULT_ERROR_CODE: 1023,
    PRISMA_URL_PROTOCOL_DELIMITER: '://',
    AT_SYMBOL: '@',
    COLON: ':',
    FORWARD_SLASH: '/',
    STATEMENT_TIMEOUT: '?statement_timeout='
  },
  LAMBDA_CONFIG: {
    TENANT_SECRET_KEY_PREFIX: 'eqms-dev-tenant-',
    DB_KEY: 'db',
    DEK_KEY: 'dek',
    LOCAL_TENANT_APP: 'local-tenant-app',
    TENANT_APP: 'tenant-app',
    TENANT_KEY: 'tenant',
    DB_SCOPE: 'quality-control',
    KMS_KEY_SUFFIX: '-key',
    S3_KEY: 's3',
    USER_KEY: 'user',
    SYSTEM: 'system',
    GOVERNANCE_DB_KEY: 'governance-db',
    GOVERNANCE_DB_KEY_LOCAL: 'local-governance-db'
  },
  ENCODE_TYPE: {
    BASE64: 'base64',
    ASCII: 'ascii',
    HEX: 'hex',
    UTF8: 'utf-8',
    SHA256: 'sha256',
    CIPHER_ALGORITHM: 'aes-256-gcm',
    IV_LENGTH: 12,
    ENCRYPTION_SEPARATOR: ':'
  },
  ENVIRONMENT_TYPE: {
    PRODUCTION: 'production'
  },
  MODULE_TYPE: {
    CONTROLLER: 'Controller',
    SERVICE: 'Service',
    REPO: 'Repository',
    DAL: 'Data Access Layer',
    HELPERS: 'Helpers',
    MIDDLEWARE: 'Middleware'
  },
  CHARS: {
    LOWER_CASE: 'abcdefghijklmnopqrstuvwxyz',
    UPPER_CASE: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    NUMBERS: '0123456789',
    SPECIAL_CHARACTER: '!@#$%^&*()_-+=<>?/[]{}|'
  },
  COMMON_METHOD_NAMES: {
    INPUT_SANITIZER: 'input sanitizer'
  },
  METHODS: {
    POST: 'post'
  },
  AUTH_LOG_MESSAGES: {
    RESOLVING_MENU_IDS: 'Resolving menu IDs for Menu',
    RESOLVED_MENU_IDS: 'Resolved menu IDs - Menu',
    MENU_ID_RESOLUTION_FAILED: 'Menu ID resolution failed',
    MENU_PERMISSIONS_NOT_AVAILABLE: 'Menu permissions not available',
    UNHANDLED_ERROR: 'Unhandled error'
  },
  HTTP_METHODS: {
    POST: 'post',
    GET: 'get'
  },
  SERVICE_MANAGERS: {
    PM2: 'PM2',
    DOCKER: 'DOCKER',
    ECS: 'ECS'
  },
  TASK_ARN: 'arn:aws:ecs:region:account-id:task/my-cluster/mock-task-id-123456',
  ENVIRONMENT: { LOCAL: 'LOCAL' },
  ON: 'ON',
  COMMON_HELPERS: { FETCH_SECRETS: 'fetchSecrets' },
  DUPLICATE_DATA: 'Data Already Exist',
  PRISMA_ERROR_MESSAGE: {
    P2002: 'Unique constraint failed on the fields',
    P2003: 'Foreign key constraint failed on the database',
    P2004: 'A constraint failed on the database',
    P2025: 'Record not found',
    P2014:
      'The change you are trying to make would violate the required relation',
    P2015: 'A related record could not be found',
    P2016: 'Query interpretation error',
    P2017: 'The records for relation are not connected',
    P2000: 'Database operation failed'
  },
  PRISMA_ERROR_CODES: {
    P2002: 'P2002',
    P2003: 'P2003',
    P2004: 'P2004',
    P2025: 'P2025',
    P2014: 'P2014',
    P2015: 'P2015',
    P2016: 'P2016',
    P2017: 'P2017',
    P2000: 'P2000'
  },
  PRISMA_ERROR_NAMES: {
    REQUEST_ERROR: 'PrismaClientKnownRequestError',
    VALIDATION_ERROR: 'PrismaClientValidationError'
  },
  RESOURCE_TYPE: {
    DB: 'db',
    DEK: 'dek',
    SQS: 'sqs'
  },
  ACTION: {
    SAVE: 'Save',
    CANCEL: 'Cancel',
    VIEW: 'View',
  },
  RECCORD_GENERATION_WATER_MARK: {
    PUBLISHED: 'PUBLISHED'
  }
};
