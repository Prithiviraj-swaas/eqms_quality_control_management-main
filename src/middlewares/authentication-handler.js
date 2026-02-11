/**
 * File Name: authentication-handler.js
 * Description: Authentication and authorization middleware for API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-10-07
 * Classification: Confidential
 */

import appConfig from '../config/app-config.js';
import endPoints from '../constants/api-path-constants.js';
import commonConstants from '../constants/common-constants.js';
import methodConstants from '../constants/methods-constants.js';
import httpRequestHelpers from '../helpers/http-request-helpers.js';
import errorHelper from '../helpers/error-helpers.js';
import headerConstants from '../constants/headers-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import logger from '../loggers/common-loggers.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import { loggerMessages } from '../utils/logger-messages.js';
import {
  getMenuPermissionsStrict,
  getActivityPermission
} from '../helpers/permissions-helper.js';
import authConstants from '../constants/authentication-constants.js';

const {
  AUTH_ERROR_MESSAGES: { MENU_PERMISSIONS_NOT_AVAILABLE, UNHANDLED_ERROR },
  AUTH_LOG_MESSAGES: { RESOLVING_MENU_IDS, MENU_ID_RESOLUTION_FAILED }
} = authConstants;

const {
  KEY: { CONTENT_TYPE },
  VALUES
} = headerConstants;
const {
  HTTP_STATUS,
  ERROR_MESSAGES,
  MODULE_NAME,
  MODULE_TYPE: { MIDDLEWARE }
} = commonConstants;

const {
  INFO,
  COMMON_METHODS: { AUTH_MIDDLEWARE }
} = loggerConstants;

const {
  INFO: { START, END }
} = loggerMessages;

const { FORBIDDEN } = HTTP_STATUS;
const { FORBIDDEN_ACCESS, VERIFICATION_FAILED } = ERROR_MESSAGES;
const errMsg = errorHelper.setErrorObj(FORBIDDEN, FORBIDDEN_ACCESS);

/**
 * Authentication middleware factory function
 * Creates middleware that validates user authentication and checks menu/action permissions
 * @param {string} menuName - The menu name to validate access for
 * @param {string} actionName - The action name to validate
 *   (e.g., 'view', 'create', 'update', 'delete')
 * @returns {Function} Express middleware function
 * @author Esakkiraja
 * @since 2025-10-07
 */
const authMiddleware = (menuName, actionName) => {
  return async (req, res, next) => {
    const commonLoggerObj = {
      uniqueId: req.uniqueId,
      methodName: AUTH_MIDDLEWARE,
      type: INFO
    };
    try {
      const messageObj = {
        process: AUTH_MIDDLEWARE,
        module: MODULE_NAME,
        type: MIDDLEWARE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Step 1: Authenticate user with auth service
      const { AUTH_SERVICE_URL } = appConfig;
      const { AUTH_SERVICE_PATH } = endPoints;
      const targetUrl = `${AUTH_SERVICE_URL}${AUTH_SERVICE_PATH}`;
      const { POST } = methodConstants;

      // Get the incoming request's headers and cookies
      const {
        headers: { tenant_key, authorization, rbac_token }
      } = req;

      const options = await httpRequestHelpers.createOptionObjects({
        method: POST,
        url: targetUrl,
        headers: {
          tenant_key,
          authorization: authorization,
          rbac_token,
          [CONTENT_TYPE]: VALUES.CONTENT_TYPE
        }
      });
      // Make the https request to the authentication service
      const authResponse = await httpRequestHelpers.callHttpRequest(options);
      const userClaims = authResponse.data;
      req.userClaims = userClaims;
      if (!userClaims) throw errMsg;

      // Step 2: Get menu IDs from cache using permissions helper
      const correlationId = req.correlationId || req.uniqueId;

      logger.info(`[${correlationId}] ${RESOLVING_MENU_IDS}: ${menuName}`);

      try {
        // Handle different parameter scenarios
        if (menuName && actionName) {
          // Both parameters provided - full validation
          const menuId = await getMenuPermissionsStrict(
            correlationId,
            menuName
          );
          const action = await getActivityPermission(correlationId, actionName);
          // Step 3: Validate access control with resolved IDs
          const accessControlResponse = validateAccessControl(
            req,
            menuId,
            action
          );
          if (!accessControlResponse) {
            throw errMsg;
          }
        }
        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);
        next();
      } catch (permissionError) {
        logger.error(
          `[${correlationId}] ${MENU_ID_RESOLUTION_FAILED}: ${permissionError.message}`
        );
        throw errorHelper.setErrorObj(
          HTTP_STATUS.FORBIDDEN,
          `${MENU_PERMISSIONS_NOT_AVAILABLE}: ${permissionError.message}`
        );
      }
    } catch (error) {
      commonLoggerObj.message = VERIFICATION_FAILED;
      const tokenVerificationLog = createLogMessageObj(commonLoggerObj);
      logger.error(tokenVerificationLog);
      const err = error.response?.data;
      const statusCode = Number(err?.code);
      if (err && !isNaN(statusCode)) {
        res.status(statusCode).send(err);
      } else {
        logger.error(`${UNHANDLED_ERROR}:`, error);
        next(error);
      }
    }
  };
};

/**
 * Validates user access control based on tenant, role, menu, and action
 * @param {Object} req - Express request object
 * @param {number} menuId - The menu ID to validate
 * @param {string} action - The action to validate
 * @returns {boolean} True if access is granted, false otherwise
 * @author Esakkiraja
 * @since 2025-10-07
 */
function validateAccessControl(req, menuId, action) {
  const { tenant_key, role_id } = req.headers;
  const userClaims = req.userClaims;
  // 1. Validate Tenant
  if (parseInt(tenant_key) !== userClaims.tenant_key) {
    return false;
  }

  // 2. Validate Role Access
  const hasRole = userClaims.roles?.some(
    role => role.role_id === parseInt(role_id)
  );
  if (!hasRole) {
    return false;
  }

  // 3. Validate Menu + Action
  const accessMap = userClaims.backendValidation || {};
  const allowedActions = accessMap[menuId];
  return !!allowedActions?.[action];
}

export default authMiddleware;
