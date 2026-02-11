/* CLASSIFICATION : CONFIDENTIAL */
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';
import DraftSaveRepository from '../repositories/draft-save-repository.js';
import { getMenuPermissionsStrict } from '../helpers/permissions-helper.js';
import draftSaveConstants from '../constants/draft-save-constants.js';
import errorHelpers from '../helpers/error-helpers.js';
import microServiceAPICall from '../helpers/external-api-helpers.js';
import methodConstants from '../constants/methods-constants.js';
import appConfig from '../config/app-config.js';
import endpoints from '../constants/api-path-constants.js';

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, DELETE }
  },
  DRAFT_MODULE,
  HTTP_STATUS: { BAD_REQUEST }
} = commonConstants;
const {
  SERVICE_NAMES: { GET_DRAFT_DATA, DELETE_DRAFT_DATA },
  ERROR_MESSAGES: { FORM_ID_NOT_FOUND }
} = draftSaveConstants;
const { DRAFT_FETCH_PATH } = endpoints;
const { MAGICSAVE_SERVICE_URL } = appConfig;
const draftFetchUrl = `${MAGICSAVE_SERVICE_URL}${DRAFT_FETCH_PATH}`;
const { POST } = methodConstants;
/**
 * @module services/draft-management-service
 * @description Centralized service for managing draft data operations across all modules
 */
class DraftManagementService {
  /**
   * Function Name: getDraftData
   * Params: context, correlationId, db
   * Description: Generic method to fetch draft data for any context
   * Author: Aravind Sekar
   * Created Date: 2025-10-08
   */
  getDraftData = async (context, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GET_DRAFT_DATA,
      type: INFO,
      moduleName: DRAFT_MODULE
    };

    try {
      const messageObj = { process: FETCH, module: DRAFT_MODULE, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const menuId = await getMenuPermissionsStrict(correlationId, context.menuSlug);

      const draftData = await microServiceAPICall(
        context,
        {
          context_type: context.contextType,
          context_instance_id: context.contextInstanceId,
          menu_id: menuId
        },
        draftFetchUrl,
        POST,
        correlationId
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return draftData?.data;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Function Name: deleteDraftData
   * Params: context, correlationId, db
   * Description: Generic method to delete draft data after successful save
   * Author: Aravind Sekar
   * Created Date: 2025-10-08
   */
  deleteDraftData = async (context, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_DRAFT_DATA,
      type: INFO,
      moduleName: DRAFT_MODULE
    };

    try {
      const messageObj = { process: DELETE, module: DRAFT_MODULE, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const menuId = await getMenuPermissionsStrict(correlationId, context.menuSlug);

      // Business Logic: Validate form ID exists before proceeding
      const formId = await DraftSaveRepository.fetchFormIdByMenuId(
        {
          tenantKey: context.tenantKey,
          organizationId: context.organizationId,
          menuId
        },
        correlationId,
        db
      );

      // Business Rule: No form ID found for the menu
      if (!formId) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, FORM_ID_NOT_FOUND);
      }

      await DraftSaveRepository.deleteDraftDataByContext(
        {
          tenantKey: context.tenantKey,
          organizationId: context.organizationId,
          contextInstanceId: context.contextInstanceId,
          userId: context.userId,
          menuId,
          contextType: context.contextType
        },
        correlationId,
        db
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
}

export default new DraftManagementService();
