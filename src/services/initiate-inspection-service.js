/**
 * File Name: initiate-inspection-service.js
 * Description: Service layer for Initiate Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import initiateInspectionConstants from '../constants/initiate-inspection-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import initiateInspectionRepository from '../repositories/initiate-inspection-repository.js';
import {
  documentUploadHelper,
  updateFileData,
  deleteDocument,
  fetchFileDocument
} from '../helpers/document-helper.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import { InitiateInspectionResponseDTO } from '../DTOs/initiate-inspection-dto.js';
import numbers from '../constants/number-constants.js';
import {
  createWorkflowInstanceForContext,
  setupMenuPermissionsAndActionControl
} from '../helpers/workflow-action-instance-helper.js';
import { getMenuPermissionsStrict } from '../helpers/permissions-helper.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { UPSERT_INITIATE_INSPECTION, FETCH_INITIATE_INSPECTION_BY_ID }
} = initiateInspectionConstants;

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
  INDEXES: { ZERO },
  ACTION: { SAVE, CANCEL, VIEW }
} = commonConstants;
const {
  MENU_SLUG: { INCOMING_INSPECTION },
  CONTEXT_TYPES
} = menuSlugConstants;

class InitiateInspectionService {
  /**
   * Handles file processing for initiate inspection
   * @description Handles file uploads, updates, and deletions
   * @param {Object} payload - The payload containing file data
   * @param {string} correlationId - The correlation ID for tracking
   * @returns {Promise<Object>} The payload with file processing data
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async handleFilesProcessing(payload, correlationId) {
    const {
      tenantKey,
      organizationId,
      authorization,
      rbacToken,
      roleId,
      files,
      createMetaData,
      updateMetaData,
      deleteFiles
    } = payload;

    // Handle file deletions
    if (deleteFiles?.length > EMPTY_ARRAY_LENGTH) {
      await deleteDocument({
        payload: {
          tenantKey,
          orgId: organizationId,
          authorization,
          mediaIds: deleteFiles,
          rbacToken,
          roleId
        },
        moduleName: MODULE_NAME,
        correlationId
      });
    }

    // Handle file metadata updates
    if (updateMetaData && Object.keys(updateMetaData)?.length > EMPTY_ARRAY_LENGTH) {
      payload.orgId = organizationId;
      await updateFileData({
        payload,
        correlationId,
        moduleName: MODULE_NAME
      });
    }

    // Handle file uploads
    if (createMetaData && createMetaData.length > EMPTY_ARRAY_LENGTH) {
      payload.documentUpload = await documentUploadHelper({
        payload: {
          tenantKey,
          orgId: organizationId,
          authorization,
          rbacToken,
          roleId,
          files,
          metaData: createMetaData
        },
        correlationId,
        moduleName: MODULE_NAME
      });
    }

    return payload;
  }

  /**
   * Upserts initiate inspection with all related data
   * @description Creates or updates initiate inspection with results, files, specifications, and deviation notes
   * @param {Object} payload - The payload containing inspection data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Success response
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async upsertInitiateInspection(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPSERT_INITIATE_INSPECTION,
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

      // Fetch part quantity type slug by part_quantity_type_id (before transaction)
      const partQuantityTypeInfo = await initiateInspectionRepository.findPartQuantityTypeSlugById(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          partQuantityTypeId: payload.partQuantityTypeId
        },
        correlationId,
        db
      );

      payload.partQuantityTypeId = partQuantityTypeInfo.partQuantityTypeId;
      const partQuantityTypeSlug = partQuantityTypeInfo.slug;

      // Validate part quantity type slug (before transaction)
      if (
        payload.inspectionSpecificationDetails &&
        payload.inspectionSpecificationDetails.length > EMPTY_ARRAY_LENGTH
      ) {
        if (
          !partQuantityTypeSlug ||
          (partQuantityTypeSlug !== 'unit' && partQuantityTypeSlug !== 'batch')
        ) {
          throw new Error(
            `Invalid or missing part quantity type slug: ${partQuantityTypeSlug}. Expected 'unit' or 'batch'.`
          );
        }
      }

      // Handle file processing before transaction
      await this.handleFilesProcessing(payload, correlationId);

      // Execute all database operations within a transaction
      await db.$transaction(
        async transaction => {
          // Step 1: Find or create incoming inspection part details
          const incomingInspectionPartDetailsId =
            await initiateInspectionRepository.findOrCreateIncomingInspectionPartDetails(
              {
                tenantKey: payload.tenantKey,
                organizationId: payload.organizationId,
                goodsInwardDetailId: payload.goodsInwardDetailId,
                createdBy: payload.createdBy
              },
              correlationId,
              transaction
            );

          payload.incomingInspectionPartDetailsId = incomingInspectionPartDetailsId;

          // Step 2: Upsert incoming inspection results
          const incomingInspectionResultId =
            await initiateInspectionRepository.upsertIncomingInspectionResults(
              payload,
              correlationId,
              transaction
            );

          payload.incomingInspectionResultId = incomingInspectionResultId;

          // Step 3: Update status to INACTIVE for deleted files in supporting files table
          if (payload.deleteFiles && payload.deleteFiles.length > EMPTY_ARRAY_LENGTH) {
            await initiateInspectionRepository.updateSupportingFilesStatus(
              {
                tenantKey: payload.tenantKey,
                organizationId: payload.organizationId,
                incomingInspectionResultId: payload.incomingInspectionResultId,
                fileIds: payload.deleteFiles,
                updatedBy: payload.updatedBy
              },
              correlationId,
              transaction
            );
          }

          // Step 4: Insert supporting files
          if (payload.documentUpload?.length > EMPTY_ARRAY_LENGTH) {
            await initiateInspectionRepository.insertSupportingFiles(
              payload,
              correlationId,
              transaction
            );
          }

          // Step 5: Process unit or batch results based on part quantity type
          if (
            payload.inspectionSpecificationDetails &&
            payload.inspectionSpecificationDetails.length > EMPTY_ARRAY_LENGTH
          ) {
            if (partQuantityTypeSlug === 'unit') {
              await this.processUnitResults(payload, correlationId, transaction);
            } else if (partQuantityTypeSlug === 'batch') {
              await this.processBatchResults(payload, correlationId, transaction);
            } else {
              // Throw error if slug is neither unit nor batch
              throw new Error(
                `Invalid part quantity type slug: ${partQuantityTypeSlug}. Expected 'unit' or 'batch'.`
              );
            }
          }

          // Step 6: Upsert deviation note
          if (payload.deviationNote) {
            await initiateInspectionRepository.upsertDeviationNote(
              payload,
              correlationId,
              transaction
            );
          }
        },
        { timeout: numbers.FIFTEEN_THOUSAND }
      );

      // Clear draft data after successful upsertion
      await this.clearDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.INCOMING_INSPECTION,
        menuSlugConstants.CONTEXT_TYPES.INITIATE_INSPECTION,
        payload?.goodsInwardDetailId || null
      );
      const menuId = await getMenuPermissionsStrict(correlationId, INCOMING_INSPECTION);
      await createWorkflowInstanceForContext({
        payload,
        menuId,
        contextType: CONTEXT_TYPES.INCOMING_INSPECTION,
        contextId: payload.incomingInspectionResultId,
        uniqueId: payload.incomingInspectionResultId,
        menuSlug: INCOMING_INSPECTION,
        correlationId,
        db,
        screenName: INCOMING_INSPECTION,
        createDynamicTask: false,
        reuseExistingInstance: false
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return { success: true };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Fetches initiate inspection details by goods inward detail ID
   * @description Retrieves complete initiate inspection details with documents, separated by unit or batch based on part_quantity_type
   * @param {Object} payload - The payload containing goods inward detail ID and part_quantity_type
   * @param {number} payload.goodsInwardDetailId - The goods inward detail ID
   * @param {string} payload.partQuantityType - The part quantity type ('unit' or 'batch')
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} payload.authorization - The authorization token
   * @param {string} payload.rbacToken - The RBAC token
   * @param {number} payload.roleId - The role ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Initiate inspection record with unit or batch data separately
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async fetchInitiateInspectionById(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INITIATE_INSPECTION_BY_ID,
      MODULE_NAME,
      INFO
    );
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
        menuSlugConstants.MENU_SLUG.INCOMING_INSPECTION,
        menuSlugConstants.CONTEXT_TYPES.INITIATE_INSPECTION,
        payload?.goodsInwardDetailId
      );
      if (draftData) {
        commonLoggerObj.message = END({
          process: FETCH,
          module: MODULE_NAME,
          type: SERVICE
        });
        logger.info(createLogMessageObj(commonLoggerObj));
        return {
          responseData: draftData,
          actionControl: {
            action_control: {
              permissions: [{ action: SAVE }, { action: CANCEL }, { action: VIEW }]
            }
          }
        };
      }

      // Validate part_quantity_type parameter
      const partQuantityType = payload.partQuantityType;
      if (!partQuantityType || (partQuantityType !== 'unit' && partQuantityType !== 'batch')) {
        throw new Error(`Invalid or missing part_quantity_type: ${partQuantityType}. Expected 'unit' or 'batch'.`);
      }

      let response;
      let rawData;

      // Fetch data based on part_quantity_type
      if (partQuantityType === 'unit') {
        rawData = await initiateInspectionRepository.findInitiateInspectionUnitById(
          payload,
          correlationId,
          db
        );
        response = InitiateInspectionResponseDTO.getInitiateInspectionUnitByIdResponseDTO(rawData);
      } else if (partQuantityType === 'batch') {
        rawData = await initiateInspectionRepository.findInitiateInspectionBatchById(
          payload,
          correlationId,
          db
        );
        response = InitiateInspectionResponseDTO.getInitiateInspectionBatchByIdResponseDTO(rawData);
      }

      // Fetch file documents if available
      if (
        response &&
        response.length > EMPTY_ARRAY_LENGTH &&
        response[ZERO].documents &&
        response[ZERO].documents.length > EMPTY_ARRAY_LENGTH
      ) {
        const { authorization, rbacToken, roleId } = payload;
        const fileIds = response[ZERO].documents;

        const fileDocuments = await fetchFileDocument({
          payload: {
            tenantKey: payload.tenantKey,
            orgId: payload.organizationId,
            authorization,
            rbacToken,
            roleId,
            fileId: fileIds
          },
          correlationId,
          moduleName: MODULE_NAME
        });

        response[ZERO].documents = fileDocuments;
      }
      const actionControl = await setupMenuPermissionsAndActionControl({
        payload,
        correlationId,
        menuSlug: INCOMING_INSPECTION,
        contextType: CONTEXT_TYPES.INCOMING_INSPECTION,
        contextId: response[ZERO]?.initiate_inspection_result_id,
        payloadMappings: {
          uniqueId: response[ZERO]?.initiate_inspection_result_id
        },
        db, // or prisma: prisma
        dynamicTask: false // optional, defaults to true
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return { response, actionControl };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Extracts unit numbers and spec results from inspection specification details
   * @description Processes observations and validates unit_number presence
   * @param {Array} inspectionSpecificationDetails - Array of specification details
   * @returns {Object} Object containing unitNumbers Set and specUnitResults array
   * @throws {Error} If unit_number is missing in any observation
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  extractUnitResults(inspectionSpecificationDetails) {
    const unitNumbers = new Set();
    const specUnitResults = [];

    for (const specDetail of inspectionSpecificationDetails) {
      const specificationCriteriaId = specDetail.specification_criteria_id;
      const observations = specDetail.observation || [];

      for (const obs of observations) {
        if (!obs.unit_number) {
          throw new Error('unit_number is required for unit type inspection observations');
        }

        const unitNumber = parseInt(obs.unit_number, 10);
        unitNumbers.add(unitNumber);

        specUnitResults.push({
          specUnitResultId: obs.specification_result_id || null,
          specificationCriteriaId,
          unitNumber,
          serialNumber: obs.unit_serial_no || null,
          testObservation: obs.test_observation || null,
          verificationResultId: obs.test_result || null
        });
      }
    }

    return { unitNumbers, specUnitResults };
  }

  /**
   * Validates unit numbers against inspection quantity
   * @description Ensures unit numbers match inspection quantity and are in valid range
   * @param {Set} unitNumbers - Set of unit numbers
   * @param {number} inspectionQuantity - Expected inspection quantity
   * @throws {Error} If validation fails
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  validateUnitNumbers(unitNumbers, inspectionQuantity) {
    const unitNumbersArray = Array.from(unitNumbers).sort((a, b) => a - b);

    if (unitNumbersArray.length !== inspectionQuantity) {
      throw new Error(
        `inspection_quantity (${inspectionQuantity}) must match the number of unique unit_numbers (${unitNumbersArray.length})`
      );
    }

    const minUnitNumber = Math.min(...unitNumbersArray);
    const maxUnitNumber = Math.max(...unitNumbersArray);
    if (minUnitNumber < 1 || maxUnitNumber > inspectionQuantity) {
      throw new Error(`unit_number must be between 1 and ${inspectionQuantity}`);
    }
  }

  /**
   * Determines overall verification result from spec results
   * @description Returns failed (2) if any observation failed, otherwise passed (1)
   * @param {Array} specUnitResults - Array of spec unit results
   * @returns {number} Verification result ID (1 = Pass, 2 = Fail)
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  determineOverallVerificationResult(specUnitResults) {
    for (const specResult of specUnitResults) {
      const testResult = parseInt(specResult.verificationResultId, 10);
      if (testResult === 2) {
        return 2; // Failed
      }
    }
    return 1; // Passed
  }

  /**
   * Processes unit results for inspection
   * @description Handles unit-based inspection results
   * Business Rules:
   * - inspection_quantity must match the number of unit records created
   * - Each unit has a unit_number (1, 2, 3, ...)
   * - No serial_number field in unit_results table
   * - Each unit can have multiple specification observations
   * @param {Object} payload - The payload containing inspection data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async processUnitResults(payload, correlationId, db) {
    // Step 1: Extract unit numbers and spec results
    const { unitNumbers, specUnitResults } = this.extractUnitResults(
      payload.inspectionSpecificationDetails
    );

    // Step 2: Validate unit numbers
    const inspectionQuantity = parseInt(payload.inspectionQuantity, 10);
    this.validateUnitNumbers(unitNumbers, inspectionQuantity);

    // Step 3: Determine overall verification result
    const overallVerificationResultId = this.determineOverallVerificationResult(specUnitResults);

    // Step 4: Upsert unit results
    const unitResultId = await initiateInspectionRepository.upsertUnitResults(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        verificationResultId: overallVerificationResultId,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy
      },
      correlationId,
      db
    );

    // Step 5: Map spec results to unit result ID and upsert
    for (const specResult of specUnitResults) {
      specResult.unitResultId = unitResultId;
    }

    await initiateInspectionRepository.upsertSpecUnitResults(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        specUnitResults,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy
      },
      correlationId,
      db
    );
  }

  /**
   * Validates batch observation fields
   * @description Ensures batch_number and batch_unit_number are present
   * @param {Object} obs - Observation object
   * @throws {Error} If required fields are missing
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  validateBatchObservation(obs) {
    if (!obs.batch_number) {
      throw new Error('batch_number is required for batch type inspection observations');
    }
    if (!obs.batch_unit_number) {
      throw new Error('batch_unit_number is required for batch type inspection observations');
    }
  }

  /**
   * Processes batch observation and updates batch data
   * @description Tracks unit numbers and failed units for a batch
   * @param {Object} batchData - Batch data object
   * @param {string} batchNumber - Batch number
   * @param {number} batchUnitNumber - Unit number within batch
   * @param {number} testResult - Test result (1 = Pass, 2 = Fail)
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  processBatchObservation(batchData, batchNumber, batchUnitNumber, testResult) {
    if (!batchData[batchNumber]) {
      batchData[batchNumber] = {
        batchNumber,
        failedUnitNumbers: new Set(),
        allUnitNumbers: new Set()
      };
    }

    batchData[batchNumber].allUnitNumbers.add(batchUnitNumber);
    if (testResult === 2) {
      batchData[batchNumber].failedUnitNumbers.add(batchUnitNumber);
    }
  }

  /**
   * Extracts batch data and spec results from inspection specification details
   * @description Processes observations and builds batch data structure
   * @param {Array} inspectionSpecificationDetails - Array of specification details
   * @returns {Object} Object containing batchData and specBatchResults
   * @throws {Error} If validation fails
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  extractBatchResults(inspectionSpecificationDetails) {
    const batchData = {};
    const specBatchResults = [];

    for (const specDetail of inspectionSpecificationDetails) {
      const specificationCriteriaId = specDetail.specification_criteria_id;
      const observations = specDetail.observation || [];

      for (const obs of observations) {
        this.validateBatchObservation(obs);

        const batchNumber = obs.batch_number;
        const batchUnitNumber = parseInt(obs.batch_unit_number, 10);
        const testResult = parseInt(obs.test_result, 10);

        this.processBatchObservation(batchData, batchNumber, batchUnitNumber, testResult);

        specBatchResults.push({
          specBatchResultId: obs.specification_result_id || null,
          specificationCriteriaId,
          batchNumber,
          batchUnitNumber,
          testObservation: obs.test_observation || null,
          verificationResultId: obs.test_result || null
        });
      }
    }

    return { batchData, specBatchResults };
  }

  /**
   * Calculates batch verification results
   * @description Determines pass/fail status for each batch based on failed units
   * @param {Object} batchData - Batch data object
   * @param {number} rejectionPerBatch - Maximum allowed rejections per batch
   * @returns {Object} Map of batch numbers to batch result objects
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  calculateBatchVerificationResults(batchData, rejectionPerBatch) {
    const batchResults = {};
    const batchNumbers = Object.keys(batchData);

    for (const batchNumber of batchNumbers) {
      const batch = batchData[batchNumber];
      const unitsFailedCount = batch.failedUnitNumbers.size;
      const verificationResultId = unitsFailedCount >= rejectionPerBatch ? 2 : 1;

      batchResults[batchNumber] = {
        batchNumber,
        unitsFailedCount,
        verificationResultId
      };
    }

    return batchResults;
  }

  /**
   * Prepares batch results data with business rules applied
   * @description Transforms batch results payload with business logic for null/zero handling
   * Business Rules:
   * - Use nullish coalescing to preserve 0 value (0 means no units failed)
   * - Default verificationResultId to null if not provided
   * @param {Object} payload - The payload containing batch data
   * @param {Array<string>} batchNumbers - Array of batch numbers
   * @param {Object} batchResults - Map of batch results by batch number
   * @param {Date} currentDateTime - Current date time
   * @returns {Array<Object>} Array of prepared batch result data objects
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  prepareBatchResultsData(payload, batchNumbers, batchResults, currentDateTime) {
    const newBatchResults = [];

    for (const batchNumber of batchNumbers) {
      const batchData = batchResults[batchNumber] || {};
      newBatchResults.push(
        initiateInspectionRepository.buildBaseCreateData({
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          currentDateTime,
          createdBy: payload.createdBy,
          additionalData: {
            fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
            batch_number: batchNumber,
            // Use nullish coalescing to preserve 0 value (0 means no units failed)
            units_failed_count: batchData.unitsFailedCount ?? null,
            fk_eqms_verification_result_lk_id: batchData.verificationResultId || null
          }
        })
      );
    }

    return newBatchResults;
  }

  /**
   * Upserts batch results with replace all strategy
   * @description Handles batch results upsert with replace all strategy (delete existing, then insert new)
   * Business Rules:
   * - If existing batch results exist, delete spec batch results first, then batch results
   * - This is required because spec batch results have a foreign key to batch results
   * - Then insert all new batch results from payload
   * @param {Object} payload - The payload containing batch data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Map of batch numbers to batch result IDs
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async upsertBatchResultsWithReplaceAll(payload, correlationId, db) {
    const currentDateTime = new Date();
    const batchNumbers = payload.batchNumbers || [];

    // Get existing batch results
    const existingBatchResults = await initiateInspectionRepository.findExistingBatchResults(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId
      },
      correlationId,
      db
    );

    // Business Rule: Replace all strategy - delete existing before inserting new
    if (existingBatchResults && existingBatchResults.length > 0) {
      // Get batch result IDs to delete related spec batch results
      const batchResultIds = existingBatchResults.map(br => br.id);

      // Business Rule: Delete spec batch results first (due to foreign key constraint)
      if (batchResultIds.length > 0) {
        await initiateInspectionRepository.deleteSpecBatchResultsByBatchResultIds(
          {
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            batchResultIds
          },
          correlationId,
          db
        );
      }

      // Delete batch results after deleting dependent spec batch results
      await initiateInspectionRepository.deleteBatchResultsByInspectionResultId(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          incomingInspectionResultId: payload.incomingInspectionResultId
        },
        correlationId,
        db
      );
    }

    // Prepare batch results data with business rules applied
    const batchResultsData = this.prepareBatchResultsData(
      payload,
      batchNumbers,
      payload.batchResults,
      currentDateTime
    );

    // Create batch results
    const batchResultMap = await initiateInspectionRepository.upsertBatchResults(
      { batchResultsData },
      correlationId,
      db
    );

    return batchResultMap;
  }

  /**
   * Processes batch results for inspection
   * @description Handles batch-based inspection results with batch validation
   * Business Rules:
   * - Observations are grouped by batch_number
   * - Each observation has batch_unit_number (unit within batch)
   * - Calculate units_failed_count per batch (count of unique failed batch_unit_numbers)
   * - If units_failed_count >= rejection_per_batch, batch is marked as FAILED
   * @param {Object} payload - The payload containing inspection data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async processBatchResults(payload, correlationId, db) {
    // Step 1: Extract batch data and spec results
    const { batchData, specBatchResults } = this.extractBatchResults(
      payload.inspectionSpecificationDetails
    );

    // Step 2: Validate rejection_per_batch
    const rejectionPerBatch = parseInt(payload.rejectionPerBatch, 10);
    if (!rejectionPerBatch || rejectionPerBatch < 0) {
      throw new Error('rejection_per_batch must be a positive integer for batch type inspection');
    }

    // Step 3: Calculate batch verification results
    const batchResults = this.calculateBatchVerificationResults(batchData, rejectionPerBatch);
    const batchNumbers = Object.keys(batchResults);

    // Step 4: Upsert batch results (replace all strategy)
    const batchResultMap = await this.upsertBatchResultsWithReplaceAll(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        batchNumbers,
        batchResults,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy
      },
      correlationId,
      db
    );

    // Step 5: Map batch result IDs and upsert spec batch results
    for (const specResult of specBatchResults) {
      specResult.batchResultId = batchResultMap[specResult.batchNumber];
    }

    await initiateInspectionRepository.upsertSpecBatchResults(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        batchResults,
        specBatchResults,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy
      },
      correlationId,
      db
    );
  }

  /**
   * Inactivates batch results not in payload
   * @description Handles business logic for inactivating batch results
   * that are not present in the payload
   * Business Rules:
   * - If no batch numbers in payload, inactive all batch results
   * - If batch numbers are provided, inactive only those not in the payload
   * @param {Object} payload - The payload containing batch data
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.incomingInspectionResultId - Incoming inspection result ID
   * @param {Array<string>} payload.batchNumbers - Array of batch numbers in payload
   * @param {number} payload.updatedBy - User ID updating the records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async inactiveBatchResultsNotInPayload(payload, correlationId, db) {
    const batchNumbers = payload.batchNumbers || [];

    // Business Rule: If no batch numbers in payload, inactive all batch results
    if (batchNumbers.length === 0) {
      await initiateInspectionRepository.updateAllBatchResultsStatusByInspectionResultId(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          incomingInspectionResultId: payload.incomingInspectionResultId,
          updatedBy: payload.updatedBy
        },
        correlationId,
        db
      );
      return;
    }

    // Business Rule: Get existing batch results and determine which ones to inactivate
    const existingBatchResults = await initiateInspectionRepository.findExistingBatchResults(
      {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId
      },
      correlationId,
      db
    );

    // Business Logic: Find batch results not in payload
    const batchResultIdsToInactive = existingBatchResults
      .filter(batchResult => !batchNumbers.includes(batchResult.batch_number))
      .map(batchResult => batchResult.id);

    // Business Rule: Only update if there are batch results to inactivate
    if (batchResultIdsToInactive.length > 0) {
      await initiateInspectionRepository.inactiveBatchResultsNotInPayload(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          batchResultIdsToInactive,
          updatedBy: payload.updatedBy
        },
        correlationId,
        db
      );
    }
  }
}

export default new (withDraftManagement(InitiateInspectionService))();
