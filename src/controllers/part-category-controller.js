import partCategoryService from '../services/part-category-service.js';
import { PartCategoryRequestDTO } from '../DTOs/part-category-dto.js';
import partCategoryConstants from '../constants/part-category-constants.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';

/**
 * @confidential
 * Classification : Confidential
 * @author Aruna Swaminathan
 * @created 20-11-2025
 **/

const {
  MODULE_NAME,
  CONTROLLER_NAMES: {
    GET_PART_CATEGORY_LIST
  },
  ACTION: {
    AUDIT: { VENDOR_PART_CATEGORY_LIST }
  },
  RESPONSE_MESSAGES
} = partCategoryConstants;

const {
  INFO: { START, END }
} = loggerMessages;
const { INFO, ERROR } = loggerConstants;
const {
  HTTP_STATUS: { OK },
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  }
} = commonConstants;

/**
 * @description Controller class for Part Category operations
 * @class PartCategoryController
 * @author Aruna Swaminathan
 * @created 20-11-2025
 */
class PartCategoryController {
  /**
   * @description Handles the HTTP request to fetch distinct part categories for a purchase order
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 20-11-2025
   */
  async fetchPartCategoryList(req, res, next) {
    const commonLoggerObj = {
      uniqueId: req.uniqueId,
      methodName: GET_PART_CATEGORY_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
      const messageObj = {
        process: VENDOR_PART_CATEGORY_LIST,
        module: MODULE_NAME,
        type: CONTROLLER
      };

    try {
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, query } = req;

      const requestObj = PartCategoryRequestDTO.fetchListRequest({
        ...headers,
        ...query
      });

      const servicePayload = {
        ...requestObj,
        authorization: headers.authorization,
        rbacToken: headers.rbac_token,
        roleId: headers.role_id,
        entityId: headers.entity_id
      };

      const partCategoryResponse = await partCategoryService.fetchPartCategoryListService(
        servicePayload,
        uniqueId,
        dbConnection,
        MODULE_NAME
      );

      const successMessage = apiResponse.createMessageString(req, RESPONSE_MESSAGES.FETCH_LIST_SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, partCategoryResponse);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      next(error);
    }
  }
}

export default new PartCategoryController();


