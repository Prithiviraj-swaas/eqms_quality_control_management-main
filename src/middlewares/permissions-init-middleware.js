/**
 * File Name: permissions-init-middleware.js
 * Description: Middleware to initialize and cache user permissions for synchronous access
 * Author: Aravind Sekar
 * Created Date: 18-01-2025
 * Classification: Confidential
 */

import { loadPermissions } from '../helpers/menu-helper.js';
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import authConstants from '../constants/authentication-constants.js';

const { INFO, ERROR } = loggerConstants;
const { MODULE_NAME } = commonConstants;

const {
  PERMISSIONS_INIT_CONSTANTS: {
    METHOD_NAME,
    DEFAULT_USER_ID,
    LOG_MESSAGES: {
      PERMISSIONS_INITIALIZED_SUCCESS,
      FAILED_TO_INITIALIZE_PERMISSIONS,
      PERMISSIONS_INIT_MIDDLEWARE_ERROR
    },
    HEADER_KEYS: {
      TENANT_KEY,
      ORG_ID,
      ORGANIZATION_ID,
      AUTHORIZATION,
      RBAC_TOKEN,
      ROLE_ID,
      USER_ID
    }
  }
} = authConstants;

/**
 * Middleware that initializes permissions on first request or when not loaded
 * Ensures permissions are cached and available for synchronous access patterns
 * @param {Object} req - Express request object
 * @param {Object} req.headers - Request headers containing auth credentials
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @author Aravind Sekar
 * @since 18-01-2025
 * @classification Confidential
 */
const initializePermissions = async (req, res, next) => {
  const commonLoggerObj = {
    uniqueId: req.correlationId,
    methodName: METHOD_NAME,
    type: INFO,
    moduleName: MODULE_NAME
  };

  try {
    // Extract necessary payload from request
    const payload = {
      tenantKey: req.headers[TENANT_KEY],
      orgId: req.headers[ORG_ID] || req.headers[ORGANIZATION_ID],
      authorization: req.headers[AUTHORIZATION],
      rbacToken: req.headers[RBAC_TOKEN],
      roleId: req.headers[ROLE_ID],
      userId: req.headers[USER_ID] || DEFAULT_USER_ID // Default system user ID if not provided
    };

    // Only proceed if we have the minimum required headers for permissions API
    if (
      payload.tenantKey &&
      payload.orgId &&
      payload.roleId &&
      payload.rbacToken
    ) {
      try {
        // Load permissions (this will use cache if available)
        await loadPermissions(payload, req.correlationId);

        logger.info(
          createLogMessageObj({
            ...commonLoggerObj,
            message: PERMISSIONS_INITIALIZED_SUCCESS
          })
        );
      } catch (error) {
        // Log err  or but don't fail the request
        logger.error(
          createLogMessageObj({
            ...commonLoggerObj,
            type: ERROR,
            message: `${FAILED_TO_INITIALIZE_PERMISSIONS}: ${error.message}`
          })
        );
        next(error);
      }
    }

    next();
  } catch (error) {
    // Log error but don't fail the request
    logger.error(
      createLogMessageObj({
        ...commonLoggerObj,
        type: ERROR,
        message: `${PERMISSIONS_INIT_MIDDLEWARE_ERROR}: ${error.message}`
      })
    );
    next(error);
  }
};

export default initializePermissions;
