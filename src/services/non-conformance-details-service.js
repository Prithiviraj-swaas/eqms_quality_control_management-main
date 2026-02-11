/**
 * File Name: non-conformance-details-service.js
 * Description: Service layer for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import nonConformanceDetailsConstants from '../constants/non-conformance-details-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import nonConformanceDetailsRepository from '../repositories/non-conformance-details-repository.js';
import errorHelper from '../helpers/error-helpers.js';
import {
  documentUploadHelper,
  deleteDocument,
  updateFileData,
  fetchFileDocument
} from '../helpers/document-helper.js';
import numbers from '../constants/number-constants.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
import isValidJson from '../validators/validate-json.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: {
    FETCH_NON_CONFORMANCE_DETAILS_LIST,
    FETCH_NON_CONFORMANCE_DETAILS_BY_ID,
    UPSERT_NON_CONFORMANCE_DETAILS,
    HANDLE_ACTION_PLAN_DETAILS
  },
  ERROR_MESSAGES,
  ACTION_PLAN_SLUGS,
  LOG_MESSAGES
} = nonConformanceDetailsConstants;

const { INFO, ERROR, VERBOSE } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT }
  },
  INDEXES: { ZERO },
  HTTP_STATUS: {  BAD_REQUEST },
  CONDITIONS: { EMPTY_ARRAY_LENGTH }
} = commonConstants;

class NonConformanceDetailsService {
  /**
   * Fetches the list of non-conformance details from the repository
   * @description Retrieves non-conformance details with related information
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of non-conformance details records
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  fetchNonConformanceDetailsList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_NON_CONFORMANCE_DETAILS_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const response = await nonConformanceDetailsRepository
        .findNonConformanceDetailsList(payload, correlationId, db);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Extracts all file IDs from response array
   * @param {Array} responseArray - Array of response items
   * @returns {Array<number>} Array of file IDs
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  extractFileIdsFromResponse(responseArray) {
    const allFileIds = [];
    responseArray.forEach(item => {
      if (item.file_ids && Array.isArray(item.file_ids)) {
        allFileIds.push(...item.file_ids);
      }
    });
    return allFileIds;
  }

  /**
   * Fetches file documents and creates a map
   * @param {Object} payload - Payload containing tenant and auth info
   * @param {Array<number>} fileIds - Array of file IDs to fetch
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<Object>} Map of fileId to file document
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  async fetchAndMapFileDocuments(payload, fileIds, correlationId) {
    const fileDocumentsMap = {};
    if (fileIds.length <= EMPTY_ARRAY_LENGTH) {
      return fileDocumentsMap;
    }

    const uniqueFileIds = [...new Set(fileIds)];
    const fileDocuments = await fetchFileDocument({
      payload: {
        tenantKey: payload.tenantKey,
        orgId: payload.organizationId,
        authorization: payload.authorization,
        fileId: uniqueFileIds,
        rbacToken: payload.rbacToken,
        roleId: payload.roleId
      },
      moduleName: MODULE_NAME,
      correlationId
    });

    if (fileDocuments && Array.isArray(fileDocuments)) {
      fileDocuments.forEach(fileDoc => {
        if (fileDoc.file_id) {
          fileDocumentsMap[fileDoc.file_id] = fileDoc;
        }
      });
    }

    return fileDocumentsMap;
  }

  /**
   * Appends file documents to response items
   * @param {Array} responseArray - Array of response items
   * @param {Object} fileDocumentsMap - Map of fileId to file document
   * @returns {Array} Response array with file documents appended
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  appendFileDocumentsToResponse(responseArray, fileDocumentsMap) {
    return responseArray.map(item => {
      const fileDocuments = [];
      if (item.file_ids && Array.isArray(item.file_ids)) {
        item.file_ids.forEach(fileId => {
          if (fileDocumentsMap[fileId]) {
            fileDocuments.push(fileDocumentsMap[fileId]);
          }
        });
      }
      return {
        ...item,
        file_documents: fileDocuments
      };
    });
  }

  /**
   * Fetches non-conformance details by inspection result ID
   * @description Retrieves detailed non-conformance information
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.inspectionResultId - The inspection result ID
   * @param {number} [payload.nonConformanceDetailsId] - Optional non-conformance details ID filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Non-conformance details record
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  fetchNonConformanceDetailsById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_NON_CONFORMANCE_DETAILS_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Check for draft data for this specific context instance
      const draftData = await this.checkDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.NON_CONFORMANCE_DETAILS,
        menuSlugConstants.CONTEXT_TYPES.NON_CONFORMANCE_DETAILS,
        payload?.inspectionResultId
      );

      if (draftData) {
        commonLoggerObj.message = END({ process: FETCH, module: MODULE_NAME, type: SERVICE });
        logger.info(createLogMessageObj(commonLoggerObj));
        return draftData;
      }
      const response = await nonConformanceDetailsRepository
        .findNonConformanceDetailsById(payload, correlationId, db);

      const responseArray = Array.isArray(response) ? response : [response];
      const allFileIds = this.extractFileIdsFromResponse(responseArray);
      const fileDocumentsMap = await this.fetchAndMapFileDocuments(
        payload,
        allFileIds,
        correlationId
      );
      const responseWithFiles = this.appendFileDocumentsToResponse(
        responseArray,
        fileDocumentsMap
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return Array.isArray(response) ? responseWithFiles : responseWithFiles[ZERO];
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };


  /**
   * Handles file deletion if requested
   * @param {Object} payload - Payload containing file deletion data
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<Array<number>>} Array of file IDs that were deleted
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  async handleFileDeletion(payload, correlationId) {
    if (!payload.documentsToDelete) {
      return [];
    }

    const mediaIds = JSON.parse(payload.documentsToDelete);
    if (Array.isArray(mediaIds) && mediaIds.length > EMPTY_ARRAY_LENGTH) {
      await deleteDocument({
        payload: {
          tenantKey: payload.tenantKey,
          orgId: payload.organizationId,
          authorization: payload.authorization,
          mediaIds,
          rbacToken: payload.rbacToken,
          roleId: payload.roleId
        },
        moduleName: MODULE_NAME,
        correlationId
      });
    }

    return mediaIds;
  }

  /**
   * Handles file uploads
   * @param {Object} payload - Payload containing file upload data
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<Array>} Array of uploaded files
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  handleFileUploads = async (payload, correlationId) => {
    const { tenantKey, organizationId, authorization, rbacToken, roleId, createMetaData,
      documentsToCreate } = payload;
    if (
      createMetaData &&
      isValidJson(createMetaData) &&
      Object.keys(JSON.parse(createMetaData)).length > EMPTY_ARRAY_LENGTH
    ) {
      const uploadPayload = {
        tenantKey,
        orgId:organizationId,
        authorization,
        rbacToken,
        roleId,
        files: documentsToCreate,
        metaData:createMetaData
      };
      payload.documentUpload = await documentUploadHelper({
        payload: uploadPayload,
        correlationId,
        moduleName: MODULE_NAME
      });
      return payload.documentUpload;
    }
    return null;
  };

  /**
   * Handles file updates with metadata
   * @param {Object} payload - Payload containing file update data
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<Object>} Updated file data
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  async handleFileUpdates(payload, correlationId) {
    // Early return if updateMetaData doesn't exist or is empty
    if (!payload.updateMetaData || Object.keys(payload.updateMetaData).length === EMPTY_ARRAY_LENGTH) {
      return null;
    }

    return await updateFileData({
      payload: {
        tenantKey: payload.tenantKey,
        orgId: payload.organizationId, // Fixed: was 'orgId'
        authorization: payload.authorization,
        rbacToken: payload.rbacToken,
        roleId: payload.roleId,
        updateMetaData: JSON.parse(payload.updateMetaData)
      },
      moduleName: MODULE_NAME,
      correlationId
    });
  }


  /**
   * Logs verbose message for skipped action plan details
   * @param {string} correlationId - Correlation ID
   * @param {string} message - Log message
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  logSkippedActionPlanDetails(correlationId, message) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: HANDLE_ACTION_PLAN_DETAILS,
      type: VERBOSE,
      moduleName: MODULE_NAME,
      message
    };
    const debugLog = createLogMessageObj(commonLoggerObj);
    logger.verbose(debugLog);
  }

  /**
   * Handles action plan details insertion based on slug
   * @param {Object} payload - Payload containing action plan data
   * @param {number} nonConformanceDetailsId - Non-conformance details ID
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Database connection
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  async handleActionPlanDetails(payload, nonConformanceDetailsId, correlationId, db) {
    if (!payload.actionPlanSlug) {
      this.logSkippedActionPlanDetails(
        correlationId,
        LOG_MESSAGES.ACTION_PLAN_DETAILS_SKIPPED_MISSING_ID
      );
      return;
    }

    const actionPlanSlug = payload.actionPlanSlug;
    const actionPayload = {
      ...payload,
      nonConformanceDetailsId
    };

    switch (actionPlanSlug) {
    case ACTION_PLAN_SLUGS.RETURN:
      if (payload.returnDetails) {
        await nonConformanceDetailsRepository.upsertReturnDetails(
          actionPayload,
          correlationId,
          db
        );
      } else {
        this.logSkippedActionPlanDetails(
          correlationId,
          `${LOG_MESSAGES.RETURN_DETAILS_SKIPPED_MISSING_PARAM} '${actionPlanSlug}'`
        );
      }
      break;

    case ACTION_PLAN_SLUGS.SCRAP:
      if (payload.scrapDescription || payload.disposalInformation) {
        await nonConformanceDetailsRepository.upsertScrapDetails(
          actionPayload,
          correlationId,
          db
        );
      } else {
        this.logSkippedActionPlanDetails(
          correlationId,
          `${LOG_MESSAGES.SCRAP_DETAILS_SKIPPED_MISSING_PARAM} '${actionPlanSlug}'`
        );
      }
      break;

    case ACTION_PLAN_SLUGS.REWORK:
      if (payload.employeeId || payload.reworkInstruction) {
        await nonConformanceDetailsRepository.upsertReworkDetails(
          actionPayload,
          correlationId,
          db
        );
      } else {
        this.logSkippedActionPlanDetails(
          correlationId,
          `${LOG_MESSAGES.REWORK_DETAILS_SKIPPED_MISSING_PARAM} '${actionPlanSlug}'`
        );
      }
      break;

      default:
        throw errorHelper.setErrorObj(
          BAD_REQUEST,
          ERROR_MESSAGES.INVALID_ACTION_PLAN_SLUG
        );
    }
  }

  /**
   * Handles file mapping creation for uploaded files
   * @param {Object} payload - Payload containing file data
   * @param {number} nonConformanceDetailsId - Non-conformance details ID
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Database connection
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  handleFileMappings = async (payload, nonConformanceDetailsId, correlationId, db) => {
    if (!payload.uploadedFiles || payload.uploadedFiles.length === ZERO) {
      return;
    }

    await nonConformanceDetailsRepository.upsertNonConformanceFiles(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        nonConformanceDetailsId,
        uploadedFiles: payload.uploadedFiles,
        createdBy: payload.createdBy
      },
      correlationId,
      db
    );
  };

  /**
   * Upserts non-conformance details with action plan and file handling
   * @description Creates or updates non-conformance details
   * @param {Object} payload - The payload containing data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Created/updated non-conformance details
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  upsertNonConformanceDetails = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_NON_CONFORMANCE_DETAILS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Handle file operations: delete, upload, and update (external API calls)
      const deletedFileIds = await this.handleFileDeletion(payload, correlationId);
      payload.uploadedFiles = await this.handleFileUploads(payload, correlationId);
      await this.handleFileUpdates(payload, correlationId);
      // Execute all database operations within a transaction
      await db.$transaction(
        async transaction => {
          // Upsert non-conformance details record
          const record = await nonConformanceDetailsRepository
            .upsertNonConformanceDetails(payload, correlationId, transaction);

          payload.nonConformanceDetailsId = record.id;

          // Update status to INACTIVE for deleted files in supporting files table
          if (deletedFileIds && deletedFileIds.length > EMPTY_ARRAY_LENGTH) {
            await nonConformanceDetailsRepository.updateNonConformanceFilesStatus(
              {
                tenantKey: payload.tenantKey,
                organizationId: payload.organizationId,
                nonConformanceDetailsId: payload.nonConformanceDetailsId,
                fileIds: deletedFileIds,
                updatedBy: payload.updatedBy
              },
              correlationId,
              transaction
            );
          }

          // Hard delete existing action plan details if updating with new action plan
          if (payload.nonConformanceDetailsId && payload.actionPlanSlug) {
            await nonConformanceDetailsRepository.hardDeleteActionPlanDetails(
              {
                nonConformanceDetailsId: payload.nonConformanceDetailsId,
                ...payload
              },
              correlationId,
              transaction
            );
          }

          // Handle action plan details and file mappings
          await this.handleActionPlanDetails(
            payload,
            payload.nonConformanceDetailsId,
            correlationId,
            transaction
          );
          await this.handleFileMappings(
            payload,
            payload.nonConformanceDetailsId,
            correlationId,
            transaction
          );

          return record;
        },
        { timeout: numbers.FIFTEEN_THOUSAND }
      );
      const contextId = payload?.inspectionResultId || null;
      await this.clearDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.NON_CONFORMANCE_DETAILS,
        menuSlugConstants.CONTEXT_TYPES.NON_CONFORMANCE_DETAILS,
        contextId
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
export default new (withDraftManagement(NonConformanceDetailsService))();


