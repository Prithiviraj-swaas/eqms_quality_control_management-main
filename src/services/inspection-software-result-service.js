/**
 * File Name: inspection-software-result-service.js
 * Description: Service layer for Inspection Software Result module
 * Author: Esakkiraja
 * Created Date: 2025-11-15
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  createCommonLoggerObj,
  createLogMessageObj
} from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import inspectionSoftwareResultConstants from '../constants/inspection-software-result-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import inspectionSoftwareResultRepository from '../repositories/inspection-software-result-repository.js';
import { fetchFileDocument } from '../helpers/document-helper.js';
import initiateInspectionRepository from '../repositories/initiate-inspection-repository.js';
import initiateInspectionService from './initiate-inspection-service.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
const {
  MODULE_NAME,
  SERVICE_NAMES: {
    UPSERT_INSPECTION_SOFTWARE_RESULT,
    FETCH_INSPECTION_SOFTWARE_RESULT_BY_ID
  }
} = inspectionSoftwareResultConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { UPSERT, FETCH }
  },
  CONDITIONS: { EMPTY_ARRAY_LENGTH },
  INDEXES: { ZERO }
} = commonConstants;

class InspectionSoftwareResultService {
  /**
   * Upserts single inspection software result with file handling
   * @description Creates or updates a single inspection software result
   * @param {Object} payload - The payload containing data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Created/updated inspection software result
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async upsertInspectionSoftwareResult(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPSERT_INSPECTION_SOFTWARE_RESULT,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = {
        process: UPSERT,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      payload = await initiateInspectionService.handleFilesProcessing(
        payload,
        correlationId
      );

      const incomingInspectionPartDetailsId =
        await initiateInspectionRepository.findOrCreateIncomingInspectionPartDetails(
          {
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            goodsInwardDetailId: payload.goodsInwardDetailId,
            createdBy: payload.createdBy
          },
          correlationId,
          db
        );
      payload.incomingInspectionPartDetailsId = incomingInspectionPartDetailsId;

      const softwareResultId =
        await inspectionSoftwareResultRepository.upsertInspectionSoftwareResult(
          payload,
          correlationId,
          db
        );
      payload.softwareResultId = softwareResultId;
      if (payload.deleteFiles?.length > EMPTY_ARRAY_LENGTH) {
        await inspectionSoftwareResultRepository.updateInspectionSoftwareSupportingFilesStatus(
          payload,
          correlationId,
          db
        );
      }
      if (payload.documentUpload?.length > EMPTY_ARRAY_LENGTH) {
        await inspectionSoftwareResultRepository.insertInspectionSoftwareSupportingFiles(
          payload,
          correlationId,
          db
        );
      }

      // Clear draft data after successful upsertion
      await this.clearDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.INCOMING_INSPECTION,
        menuSlugConstants.CONTEXT_TYPES.SOFTWARE,
        payload?.incomingInspectionPartDetailsId || null
      );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return true;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  async fetchInspectionSoftwareResultById(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INSPECTION_SOFTWARE_RESULT_BY_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      // Check for draft data for this specific context instance
      const draftData = await this.checkDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.INCOMING_INSPECTION,
        menuSlugConstants.CONTEXT_TYPES.SOFTWARE,
        payload?.incomingInspectionPartDetailsId
      );
      if (draftData) {
        commonLoggerObj.message = END({
          process: FETCH,
          module: MODULE_NAME,
          type: SERVICE
        });
        logger.info(createLogMessageObj(commonLoggerObj));
        return draftData;
      }
      const softwareResultResponse =
        await inspectionSoftwareResultRepository.findInspectionSoftwareResultById(
          payload,
          correlationId,
          db
        );
      if (softwareResultResponse?.length > EMPTY_ARRAY_LENGTH) {
        if (
          softwareResultResponse[ZERO]?.documents?.length > EMPTY_ARRAY_LENGTH
        ) {
          const fileIds = softwareResultResponse[ZERO].documents;
          softwareResultResponse[ZERO].documents = await fetchFileDocument({
            payload: {
              tenantKey: payload.tenantKey,
              orgId: payload.organizationId,
              authorization: payload.authorization,
              fileId: fileIds,
              rbacToken: payload.rbacToken,
              roleId: payload.roleId
            },
            correlationId,
            moduleName: MODULE_NAME
          });
        }
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return softwareResultResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new (withDraftManagement(InspectionSoftwareResultService))();
