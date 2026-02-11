const loggerConstants = {
  AUDIT: 'audit',
  INFO: 'info',
  ERROR: 'error',
  DEBUG: 'debug',
  VERBOSE: 'verbose',
  SECONDS: 'seconds',
  MILLI_SECONDS: 'milliseconds',
  CUSTOM_LEVELS: {
    error: 0,
    warn: 1,
    audit: 2,
    info: 3,
    verbose: 4
  },
  ERROR_MESSAGES: {
    DB_ERROR: 'Failed to insert log into database'
  },
  EMIT_MESSAGES: 'logged',
  USER_AGENTS: 'user-agent',
  ERROR_TYPE: {
    REFERENCE_ERROR: 'ReferenceError',
    TYPE_ERROR: 'TypeError',
    SYNTAX_ERROR: 'SyntaxError'
  },
  LOG_STATUS: {
    ON: 'ON'
  },
  COMMON_METHODS: {
    MICRO_SERVICE_API_CALL: 'microServiceAPICall',
    AUTH_MIDDLEWARE: 'authMiddleware',
    ERROR_HANDLER: 'commonErrorHandler',
    UPLOAD_DOCUMENT_HELPER: 'documentUpload',
    DELETE_DOCUMENT_HELPER: 'deleteDocument',
    DOCUMENT_UPLOAD_HELPER: 'documentUploadHelper',
    ENCRYPTION: 'dataEncryption',
    DECRYPTION: 'dataDecryption',
    SHA256HASHING: 'createSHA256Token',
    CREATE_HASH_PASSWORD: 'createPasswordHash',
    DECRYPT_USER_DATA_HELPER: 'decryptUserDataHelper'
  },
  CLOUD_WATCH_CONSTANTS: {
    SERVICE: 'cloudwatch',
    LOGGER_CACHE_KEY: 'eqms-cloudwatch',
    SYSTEM_SCOPE: 'system',
    LOG_STREAM_KEY: 'log-stream-quality-control-management',

    OPERATION_LOG: {
      PREFIX: 'eqms/',
      SUFFIX: '/system/operation',
      PATH: 'src/logs/operations.log'
    },
    ERROR_LOG: {
      PREFIX: 'eqms/',
      SUFFIX: '/system/error',
      PATH: 'src/logs/error.log'
    },
    AUDIT_LOG: {
      PREFIX: 'eqms/',
      SUFFIX: '/system/audit',
      PATH: 'src/logs/audit.log'
    }
  }
};

export default loggerConstants;
