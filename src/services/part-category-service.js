import partCategoryConstants from '../constants/part-category-constants.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import commonConstants from '../constants/common-constants.js';
import microServiceAPICall from '../helpers/external-api-helpers.js';
import appConfig from '../config/app-config.js';
import apiPathConstants from '../constants/api-path-constants.js';
import methodConstants from '../constants/methods-constants.js';
import numbers from '../constants/number-constants.js';
import { PartCategoryResponseDTO } from '../DTOs/part-category-dto.js';

/**
 * @confidential
 * Classification : Confidential
 * @author Aruna Swaminathan
 * @created 20-11-2025
 **/

const {
  SERVICE_NAMES,
  MODULE_NAME
} = partCategoryConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  STATUS_VALUE: { ACTIVE }
} = commonConstants;

const { VENDOR_PURCHASE_SERVICE_URL } = appConfig;
const { VENDOR_PURCHASE_PURCHASE_ORDER_FETCH_PATH } = apiPathConstants;
const { GET } = methodConstants;
const { ZERO } = numbers;

/**
 * @description Service class for Part Category operations
 * @class PartCategoryService
 * @author Aruna Swaminathan
 * @created 20-11-2025
 */
class PartCategoryService {
  /**
   * @description Fetches distinct part categories for a given purchase order by calling external API
   * @description This method calls the vendor-purchase service API to get purchase order details
   *              and extracts unique part categories from part_details where status = 1
   * @param {Object} payload - Payload containing tenantKey, organizationId, purchaseOrderId, authorization, rbacToken, roleId, entityId
   * @param {string} correlationId - Correlation ID for logging
   * @param {Object} db - Database connection (not used, kept for compatibility)
   * @param {string} moduleName - Module name for logging
   * @returns {Promise<Array>} Array of distinct part categories mapped through DTO
   * @author Aruna Swaminathan
   * @created 20-11-2025
   */
  async fetchPartCategoryListService(payload, correlationId, db, moduleName = MODULE_NAME) {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: SERVICE_NAMES.FETCH_PART_CATEGORY_LIST,
      type: INFO,
      moduleName
    };

    const messageObj = {
      process: FETCH,
      module: moduleName,
      type: SERVICE
    };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      // Call external API to fetch purchase order by ID
      const apiUrl = `${VENDOR_PURCHASE_SERVICE_URL}${VENDOR_PURCHASE_PURCHASE_ORDER_FETCH_PATH}${payload.purchaseOrderId}`;

      const apiPayload = {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        authorization: payload.authorization,
        rbacToken: payload.rbacToken,
        roleId: payload.roleId,
        entityId: payload.entityId
      };

      const apiResponse = await microServiceAPICall(
        apiPayload,
        null,
        apiUrl,
        GET,
        correlationId
      );

      // Extract part categories from part_details where status = 1
      const purchaseOrderData = apiResponse?.data?.[ZERO];
      if (!purchaseOrderData?.part_category_details) {
        loggerObj.message = END(messageObj);
        logger.info(createLogMessageObj(loggerObj));
        return [];
      }

      // Validate that part_details is an array before filtering
      if (!Array.isArray(purchaseOrderData.part_category_details)) {
        loggerObj.message = END(messageObj);
        logger.info(createLogMessageObj(loggerObj));
        return [];
      }

      // Filter part_details where status = 1 and extract unique categories
      const activePartDetails = purchaseOrderData.part_category_details.filter(
        partDetail => partDetail.status === ACTIVE
      );

      // Create a map to store unique part categories
      const categoryMap = new Map();

      for (const partDetail of activePartDetails) {
        // Validate partDetail exists and is an object
        if (!partDetail || typeof partDetail !== 'object') {
          continue;
        }

        const categoryId = partDetail.part_category_id;
        
        // Validate categoryId exists, is not null/undefined, and is a valid number
        if (categoryId !== null && categoryId !== undefined && !categoryMap.has(categoryId)) {
          categoryMap.set(categoryId, {
            id: categoryId,
            part_category_name: partDetail.part_category_name || null,
            status: ACTIVE
          });
        }
      }

      // Convert map to array and sort by id
      const records = Array.from(categoryMap.values()).sort((a, b) => a.id - b.id);

      // Transform response using DTO
      const response = PartCategoryResponseDTO.getListResponse(records);

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return response;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }
}

export default new PartCategoryService();

