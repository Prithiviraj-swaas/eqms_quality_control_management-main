/**
     * File Name: permissions-service-constants.js
     *Classification : Confidential
**/
const permissionsServiceConstants = {
  MODULE_NAME: 'permissions-service',
  SERVICE_NAMES: {
    FETCH_PERMISSIONS: 'fetchPermissions',
    FETCH_SERVICE_TOKEN: 'fetchServiceToken'
  },
  CACHE_KEYS: {
    PERMISSIONS: 'tenant-permissions',
    TRUST_TOKEN: 'tenant-trust-token'
  },
  CACHE_TTL: 7200, // 2 hours in seconds
  SERVICE_TOKEN: {
    DEFAULT_USER_ID: 0, // System User Id
    REQUEST_TO: 'ORG_SERVICE',
    REQUEST_FROM: 'DND_SERVICE',
    REQUEST_ACTION: 'create_product'
  },
  ENVIRONMENT: {
    LOCAL: 'LOCAL'
  },
  TASK_METADATA: {
    ECS_URI_PATH: '/task',
    ARN_SEPARATOR: '/'
  },
  LOG_MESSAGES: {
    CACHE_HIT: 'Permissions retrieved from cache',
    CACHE_MISS: 'Cache miss - fetching permissions from API',
    CACHE_SUCCESS: 'Permissions cached successfully',
    CACHE_INIT_FAILED: 'Cache initialization failed',
    CACHE_STORAGE_ERROR: 'Cache storage error',
    CACHE_RETRIEVAL_ERROR: 'Cache retrieval error',
    SERVICE_TOKEN_SUCCESS: 'Service token fetched successfully',
    SERVICE_TOKEN_FAILED: 'Service token fetch failed'
  },
  ERROR_MESSAGES: {
    PERMISSIONS_FETCH_FAILED: 'Failed to fetch permissions from API',
    SERVICE_TOKEN_FETCH_FAILED: 'Failed to fetch service token from API'
  },
  WARNING_MESSAGES: {
    PERMISSIONS_NOT_LOADED: 'Permissions not loaded yet, using fallback structure'
  }
};

export default permissionsServiceConstants;
