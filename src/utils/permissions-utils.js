/**
     * File Name: permissions-service.js
     *Classification : Confidential
**/
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import permissionsServiceConstants from '../constants/permissions-service-constants.js';
import endpoints from '../constants/api-path-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from './logger-messages.js';
import microServiceAPICall from '../helpers/external-api-helpers.js';
import fetchServiceToken from '../helpers/service-token-helper.js';
import createCacheConnection from '../config/cache-config.js';
import appConfig from '../config/app-config.js';
import errorHelpers from '../helpers/error-helpers.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_PERMISSIONS },
  CACHE_KEYS: { PERMISSIONS },
  CACHE_TTL,
  LOG_MESSAGES: {
    CACHE_HIT,
    CACHE_MISS,
    CACHE_SUCCESS,
    CACHE_INIT_FAILED,
    CACHE_STORAGE_ERROR,
    CACHE_RETRIEVAL_ERROR
  },
  ERROR_MESSAGES: { PERMISSIONS_FETCH_FAILED }
} = permissionsServiceConstants;

const { PERMISSIONS_MENU_SERVICE_PATH, PERMISSIONS_ACTIVITY_SERVICE_PATH } = endpoints;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  HTTP_STATUS: { INTERNAL_SERVER_ERROR },
  HTTP_METHODS: { GET }
} = commonConstants;

const { ORG_SERVICE_URL } = appConfig;

class PermissionsService {
  constructor() {
    this.cacheInstance = null;
    this.cacheKey = PERMISSIONS;
  }

  /**
   * Function Name: initializeCache
   * Description: Initialize cache connection once during service instantiation
   * Author: Aravind Sekar
   * Created Date: 19-07-2025
   */
  async initializeCache() {
    try {
      this.cacheInstance = await createCacheConnection();
    } catch (error) {
      logger.error(`${CACHE_INIT_FAILED}: ${error.message}`);
      this.cacheInstance = null;
    }
  }

  /**
   * Function Name: getCacheInstance
   * Description: Get cache instance with lazy initialization fallback
   * Author: Aravind Sekar
   * Created Date: 19-07-2025
   */
  async getCacheInstance() {
    if (!this.cacheInstance) {
      await this.initializeCache();
    }
    return this.cacheInstance;
  }

  /**
   * Function Name: fetchPermissions
   * Params: payload, correlationId
   * Description: This method fetches permissions from cache or API, caches the result for 2 hours.
   *              It handles cache miss scenarios by calling the external API.
   * Author: Aravind Sekar
   * Created Date: 19-07-2025
   */
  fetchPermissions = async (payload, correlationId) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_PERMISSIONS,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Start logging
      const messageObj = { process: FETCH_PERMISSIONS, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Get cache instance from constructor (single instance reuse)
      const cacheInstance = await this.getCacheInstance();

      // Try to get from cache first
      const cachedPermissions = await this.fetchPermissionsFromCache(correlationId);

      // If cache hit, return cached data
      if (cachedPermissions) {
        logger.info(
          createLogMessageObj({
            ...commonLoggerObj,
            message: CACHE_HIT
          })
        );

        // End logging
        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);

        return cachedPermissions;
      }

      // Cache miss - fetch from API
      logger.info(
        createLogMessageObj({
          ...commonLoggerObj,
          message: CACHE_MISS
        })
      );

      // First, get the service token
      const serviceToken = await fetchServiceToken(payload, correlationId);

      // Prepare API URL
      const menuUrl = `${ORG_SERVICE_URL}${PERMISSIONS_MENU_SERVICE_PATH}`;
      const activityUrl = `${ORG_SERVICE_URL}${PERMISSIONS_ACTIVITY_SERVICE_PATH}`;

      // Prepare payload with service token for microServiceAPICall
      const apiPayload = {
        ...payload,
        serviceToken: serviceToken
      };

      // Make the API call using microServiceAPICall
      const [menuResponse, activityResponse] = await Promise.all([
        microServiceAPICall(apiPayload, {}, menuUrl, GET, correlationId),
        microServiceAPICall(apiPayload, {}, activityUrl, GET, correlationId)
      ]);

      // Validate API response structure
      if (!menuResponse?.data || !activityResponse?.data) {
        throw errorHelpers.setErrorObj(INTERNAL_SERVER_ERROR, PERMISSIONS_FETCH_FAILED);
      }
      const permissionData = { MENU: menuResponse.data, ACTIVITY: activityResponse.data };

      // Cache the response
      try {
        await cacheInstance.set(this.cacheKey, JSON.stringify(permissionData), CACHE_TTL);
        logger.info(
          createLogMessageObj({
            ...commonLoggerObj,
            message: CACHE_SUCCESS
          })
        );
      } catch (cacheError) {
        logger.error(
          createLogMessageObj({
            ...commonLoggerObj,
            type: ERROR,
            message: `${CACHE_STORAGE_ERROR}: ${cacheError.message}`
          })
        );
        // Continue execution even if caching fails
      }

      // End logging
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return permissionData;
    } catch (error) {
      // Error logging
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message || PERMISSIONS_FETCH_FAILED;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
  fetchPermissionsFromCache = async correlationId => {
    try {
      // Use the constructor's cache instance and cache key
      const cacheInstance = await this.getCacheInstance();
      const permissions = await cacheInstance.get(this.cacheKey);

      if (permissions) {
        return typeof permissions === 'string' ? JSON.parse(permissions) : permissions;
      }

      return null; // Cache miss - return null
    } catch (cacheError) {
      // Log cache error but don't throw - let main method handle API fallback
      logger.error(
        createLogMessageObj({
          uniqueId: correlationId,
          methodName: FETCH_PERMISSIONS,
          type: ERROR,
          moduleName: MODULE_NAME,
          message: `${CACHE_RETRIEVAL_ERROR}: ${cacheError.message}`
        })
      );
      return null;
    }
  };
}

export default new PermissionsService();

