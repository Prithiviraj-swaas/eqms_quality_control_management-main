/**
 * File Name: inspection-specification-controller.js
 * Description: Controller class for Inspection Specification module
 * Author: Esakkiraja
 * Created Date: 2025-11-14
 * @classification Confidential
 */

import inspectionSpecificationService from '../services/inspection-specification-service.js';
import { InspectionSpecificationRequestDTO } from '../DTOs/inspection-specification-dto.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import inspectionSpecificationConstants from '../constants/inspection-specification-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  createCommonLoggerObj,
  createLogMessageObj
} from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';

const {
  MODULE_NAME,
  CONTROLLER_NAMES: { GET_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID }
} = inspectionSpecificationConstants;

const {
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  HTTP_STATUS: { OK },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * @description Controller class for Inspection Specification module
 * @class
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
class InspectionSpecificationController {
  /**
   * @description Handles HTTP GET request to fetch inspection specification by goods inward detail ID
   * @param {import('express').Request} req - Express request object
   * @param {string} req.uniqueId - Correlation ID for logs
   * @param {Object} req.dbConnection - Database connection (Prisma client)
   * @param {Object} req.headers - Headers containing tenant/org identifiers
   * @param {Object} req.params - URL parameters containing purchase_order_part_id
   * @param {Object} req.query - Query parameters containing type (optional)
   * @param {import('express').Response} res - Express response object
   * @param {import('express').NextFunction} next - Express next middleware function
   * @returns {Promise<void>} Sends JSON response
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async getInspectionSpecificationByGoodsInwardDetailId(req, res, next) {
    try {
      const commonLoggerObj = createCommonLoggerObj(
        req.uniqueId,
        GET_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID,
        MODULE_NAME,
        INFO
      );
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, params, query } = req;
      const requestObj =
        InspectionSpecificationRequestDTO.getInspectionSpecificationByGoodsInwardDetailIdRequestDTO(
          {
            ...headers,
            ...params,
            ...query
          }
        );
      requestObj.authorization = req.headers.authorization;
      requestObj.rbacToken = req.headers.rbac_token;
      requestObj.roleId = req.headers.role_id;
      const inspectionSpecificationResponse =
        await inspectionSpecificationService.fetchInspectionSpecificationByGoodsInwardDetailId(
          requestObj,
          uniqueId,
          dbConnection
        );

      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(
        OK,
        successMessage,
        inspectionSpecificationResponse
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default new InspectionSpecificationController();
