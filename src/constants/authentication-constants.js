/**
     * File Name: authentication-constants.js
     *Classification : Confidential
**/

import numberConstants from './number-constants.js';

const { ZERO } = numberConstants;

const MENU_TYPES = {
  MENU: 'MENU',
  SUB_MENUS: 'SUB_MENUS',
  SUB_LEVEL_MENU: 'SUB_LEVEL_MENU'
};

const AUTH_ERROR_MESSAGES = {
  MENU_PERMISSIONS_NOT_AVAILABLE: 'Menu permissions not available',
  UNHANDLED_ERROR: 'Unhandled error'
};

const AUTH_LOG_MESSAGES = {
  RESOLVING_MENU_IDS: 'Resolving menu IDs for Menu',
  RESOLVED_MENU_IDS: 'Resolved menu IDs - Menu',
  MENU_ID_RESOLUTION_FAILED: 'Menu ID resolution failed'
};

const SEPARATORS = {
  DOT: '.',
  COMMA: ','
};

const PERMISSIONS_INIT_CONSTANTS = {
  METHOD_NAME: 'initializePermissions',
  DEFAULT_USER_ID: ZERO,
  LOG_MESSAGES: {
    PERMISSIONS_INITIALIZED_SUCCESS: 'Permissions initialized successfully',
    FAILED_TO_INITIALIZE_PERMISSIONS: 'Failed to initialize permissions',
    PERMISSIONS_INIT_MIDDLEWARE_ERROR: 'Permissions initialization middleware error'
  },
  HEADER_KEYS: {
    TENANT_KEY: 'tenant_key',
    ORG_ID: 'org_id',
    ORGANIZATION_ID: 'organization_id',
    AUTHORIZATION: 'authorization',
    RBAC_TOKEN: 'rbac_token',
    ROLE_ID: 'role_id',
    USER_ID: 'user_id'
  }
};

export default {
  MENU_TYPES,
  AUTH_ERROR_MESSAGES,
  AUTH_LOG_MESSAGES,
  SEPARATORS,
  PERMISSIONS_INIT_CONSTANTS
};


