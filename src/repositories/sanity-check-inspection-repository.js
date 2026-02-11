/**
 * File Name: sanity-check-inspection-repository.js
 * Description: Repository layer for sanity check inspection database operations
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import sanityCheckInspectionConstants from '../constants/sanity-check-inspection-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import baseRepository from './base-repository.js';
import { SanityCheckInspectionResponseDTO } from '../DTOs/sanity-check-inspection-dto.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_SANITY_CHECK_INSPECTION_LIST,
    FIND_SANITY_CHECK_INSPECTION_BY_ID,
    UPSERT_SANITY_CHECK_INSPECTION,
    DELETE_SANITY_CHECK_INSPECTION,
    FIND_SANITY_CHECK_INSPECTION_SPEC_RESULT,
    INSERT_SANITY_CHECK_INSPECTION_SPEC_RESULTS,
    UPDATE_SANITY_CHECK_INSPECTION_SPEC_RESULTS,
    INSERT_SANITY_CHECK_INSPECTION_SUPPORTING_FILES,
    UPDATE_SANITY_CHECK_INSPECTION_SUPPORTING_FILES,
    FIND_PURCHASE_ORDER_ID_BY_PART_DETAIL_ID
  },
  MODELS: {
    SANITY_CHECK_INSPECTION_MODEL,
    SANITY_CHECK_INSPECTION_SPEC_RESULTS_MODEL,
    SANITY_CHECK_INSPECTION_SUPPORTING_FILES_MODEL,
    PURCHASE_ORDER_PART_DETAIL_MODEL,
    PURCHASE_ORDER_MODEL,
    STATUS_LK_MODEL
  }
} = sanityCheckInspectionConstants;

const {
  MODULE_TYPE: { REPO },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE, DELETE, UPSERT }
  },
  STATUS_VALUE: { ACTIVE, INACTIVE },
  DB_CONSTANT: { BASE_VERSION },
  STATUS_SLUG: { ACTIVE_SLUG }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class SanityCheckInspectionRepository extends baseRepository {
  /**
   * Helper method to initialize logger objects
   * @description Reduces duplication of logger initialization code
   * @private
   * @function initializeLogger
   * @param {string} correlationId - Correlation ID for logs
   * @param {string} methodName - Method name constant
   * @param {string} process - Process type (FETCH, INSERT, UPDATE, etc.)
   * @returns {Object} Object containing commonLoggerObj and messageObj
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  initializeLogger = (correlationId, methodName, process) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process, module: MODULE_NAME, type: REPO };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    return { commonLoggerObj, messageObj };
  };

  /**
   * Helper method to end logging
   * @description Reduces duplication of end logging code
   * @private
   * @function endLogging
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  endLogging = (commonLoggerObj, messageObj) => {
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
  };

  /**
   * Helper method to handle errors with logging
   * @description Reduces duplication of error handling code
   * @private
   * @function handleError
   * @param {Object} commonLoggerObj - Logger object
   * @param {Error} error - Error object
   * @throws {Error} Re-throws the error
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  handleError = (commonLoggerObj, error) => {
    commonLoggerObj.type = ERROR;
    const errLog = createLogMessageObj(commonLoggerObj);
    logger.error(errLog);
    throw error;
  };

  /**
   * Helper method to build base where condition
   * @description Creates base where condition with tenant and organization
   * @private
   * @function buildBaseWhereCondition
   * @param {number} tenantKey - Tenant identifier
   * @param {number} organizationId - Organization identifier
   * @returns {Object} Base where condition object
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  buildBaseWhereCondition = (tenantKey, organizationId) => {
    return {
      eqms_tenant_key: tenantKey,
      fk_eqms_organization_id: organizationId
    };
  };

  /**
   * Helper method to apply purchase order or part detail filter to where condition
   * @description Applies purchase order ID or part detail ID filter to where condition
   * @private
   * @function applyPurchaseOrderFilter
   * @param {Object} whereCondition - Where condition object to modify
   * @param {Object} payload - Payload containing purchaseOrderId and partDetailId
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  applyPurchaseOrderFilter = async (whereCondition, payload, correlationId, db) => {
    if (payload.purchaseOrderId) {
      const partDetailIds = await this.getPartDetailIdsByPurchaseOrderId(
        payload.purchaseOrderId,
        payload.tenantKey,
        payload.organizationId,
        correlationId,
        db
      );
      if (partDetailIds.length > 0) {
        whereCondition.fk_eqms_purchase_order_part_detail_id = {
          in: partDetailIds
        };
      } else {
        // If no part details found, return empty result
        whereCondition.fk_eqms_purchase_order_part_detail_id = -1;
      }
    } else if (payload.partDetailId) {
      whereCondition.fk_eqms_purchase_order_part_detail_id = payload.partDetailId;
    }
  };

  /**
   * Repository method to find sanity check inspection list
   * @description Fetches list of sanity check inspections with optional filters.
   * Uses nested Prisma joins (PO -> Part Details -> Inspections) which can result in large result sets.
   * For large datasets, consider implementing pagination at the service/API layer using skip/take parameters
   * or filtering by specific purchaseOrderId/partDetailId to limit the result set size.
   * @function findSanityCheckInspectionList
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.status - Optional status filter
   * @param {number=} payload.purchaseOrderId - Optional purchase order ID filter (recommended for large datasets)
   * @param {number=} payload.partDetailId - Optional part detail ID filter (recommended for large datasets)
   * @param {number=} payload.vendorId - Optional vendor ID filter
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Array of sanity check inspection records
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  findSanityCheckInspectionList = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_SANITY_CHECK_INSPECTION_LIST,
      FETCH
    );
    try {
      // Build where condition starting from purchase order
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      // Apply purchase order ID filter if provided
      if (payload.purchaseOrderId) {
        whereCondition.id = payload.purchaseOrderId;
      }

      // Apply vendor filter if provided
      if (payload.vendorId) {
        whereCondition.fk_eqms_vendor_id = payload.vendorId;
      }

      // Apply part detail filter if provided
      if (payload.partDetailId) {
        whereCondition.eqms_purchase_order_part_detail = {
          some: {
            id: payload.partDetailId
          }
        };
      }

      // Build inspection where clause using tenant/organization from whereCondition to avoid duplication
      const inspectionWhere = {
        eqms_tenant_key: whereCondition.eqms_tenant_key,
        fk_eqms_organization_id: whereCondition.fk_eqms_organization_id
      };

      // Use purchase order join structure - list view doesn't need spec results and supporting files
      const joins = this.buildPurchaseOrderJoins(
        payload,
        false, // includeSpecResults - not needed for list
        false, // includeSupportingFiles - not needed for list
        false // includePartDetails - minimal for list performance
      );

      // Set inspection where condition directly
      joins.select.eqms_purchase_order_part_detail.select.eqms_sanity_check_inspection.where =
        inspectionWhere;

      const purchaseOrderList = await this.fetchAllRecord({
        prisma: db,
        model: PURCHASE_ORDER_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response =
        SanityCheckInspectionResponseDTO.getSanityCheckInspectionListResponseDTO(purchaseOrderList);

      this.endLogging(commonLoggerObj, messageObj);
      return response;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to find sanity check inspection by ID with details
   * @description Fetches single sanity check inspection with spec results and supporting files
   * @function findSanityCheckInspectionById
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.sanityCheckInspectionId - Optional sanity check inspection ID
   * @param {number=} payload.purchaseOrderId - Optional purchase order ID filter
   * @param {number=} payload.partDetailId - Optional part detail ID filter
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Sanity check inspection record with details
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  findSanityCheckInspectionById = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_SANITY_CHECK_INSPECTION_BY_ID,
      FETCH
    );
    try {
      // Build where condition starting from purchase order
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      // Build inspection where condition
      let inspectionWhere = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      if (payload.sanityCheckInspectionId) {
        inspectionWhere.id = payload.sanityCheckInspectionId;
      }

      if (payload.purchaseOrderId && payload.partDetailId) {
        // Filter by purchase order and part detail ID
        whereCondition.id = payload.purchaseOrderId;
        whereCondition.eqms_purchase_order_part_detail = {
          some: {
            id: payload.partDetailId
          }
        };
      } else if (payload.purchaseOrderId) {
        whereCondition.id = payload.purchaseOrderId;
      } else if (payload.partDetailId) {
        whereCondition.eqms_purchase_order_part_detail = {
          some: {
            id: payload.partDetailId
          }
        };
      }

      // Use purchase order join structure with all details for by ID queries
      const joins = this.buildPurchaseOrderJoins(
        payload,
        true, // includeSpecResults
        true, // includeSupportingFiles
        true // includePartDetails
      );

      // Add inspection where condition
      joins.select.eqms_purchase_order_part_detail.select.eqms_sanity_check_inspection.where =
        inspectionWhere;

      const purchaseOrderList = await this.fetchAllRecord({
        prisma: db,
        model: PURCHASE_ORDER_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);
      return purchaseOrderList;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to get part detail IDs by purchase order ID
   * @description Helper method to fetch part detail IDs for a purchase order
   * @private
   * @function getPartDetailIdsByPurchaseOrderId
   * @param {number} purchaseOrderId - Purchase order ID
   * @param {number} tenantKey - Tenant identifier
   * @param {number} organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<number>>} Array of part detail IDs
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getPartDetailIdsByPurchaseOrderId = async (
    purchaseOrderId,
    tenantKey,
    organizationId,
    correlationId,
    db
  ) => {
    try {
      const whereCondition = this.buildBaseWhereCondition(tenantKey, organizationId);
      whereCondition.fk_eqms_purchase_order_id = purchaseOrderId;

      const partDetails = await this.fetchAllRecord({
        prisma: db,
        model: PURCHASE_ORDER_PART_DETAIL_MODEL,
        data: whereCondition,
        joins: {
          select: {
            id: true
          }
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      return partDetails && partDetails.length > 0 ? partDetails.map(part => part.id) : [];
    } catch (error) {
      logger.error({
        uniqueId: correlationId,
        message: `Error fetching part detail IDs: ${error.message}`,
        moduleName: MODULE_NAME
      });
      return [];
    }
  };

  /**
   * Repository method to upsert sanity check inspection
   * @description Creates or updates sanity check inspection record
   * @function upsertSanityCheckInspection
   * @param {Object} payload - Upsert payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.sanityCheckInspectionId - Optional inspection ID for update
   * @param {number} payload.partDetailId - Part detail ID
   * @param {string} payload.supplyReferenceNo - Supply reference number
   * @param {number} payload.supplyReceived - Supply received quantity
   * @param {string=} payload.remarks - Remarks
   * @param {number} payload.createdBy - User ID creating the record
   * @param {number} payload.modifiedBy - User ID modifying the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Upserted inspection record
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  upsertSanityCheckInspection = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_SANITY_CHECK_INSPECTION,
      UPSERT
    );
    try {
      const currentDateTime = new Date();

      let inspectionResult;

      if (payload.sanityCheckInspectionId) {
        // Update existing inspection
        const updateData = {
          supply_reference_number: payload.supplyReferenceNo,
          supply_received: payload.supplyReceived,
          remarks: payload.remarks,
          modified_by: payload.modifiedBy,
          modified_date: currentDateTime
        };

        if (payload.status !== null && payload.status !== undefined) {
          updateData.status = payload.status;
        }

        inspectionResult = await this.updateRecord({
          prisma: db,
          model: SANITY_CHECK_INSPECTION_MODEL,
          data: updateData,
          condition: {
            id: payload.sanityCheckInspectionId,
            eqms_tenant_key: payload.tenantKey,
            fk_eqms_organization_id: payload.organizationId
          },
          modifiedBy: payload.modifiedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME
        });
      } else {
        // Create new inspection
        const createData = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_purchase_order_part_detail_id: payload.partDetailId,
          supply_reference_number: payload.supplyReferenceNo,
          supply_received: payload.supplyReceived,
          remarks: payload.remarks,
          status: ACTIVE,
          created_date: currentDateTime,
          created_by: payload.createdBy,
          modified_date: currentDateTime,
          modified_by: payload.createdBy
        };

        const result = await this.createRecord({
          prisma: db,
          model: SANITY_CHECK_INSPECTION_MODEL,
          data: [createData],
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });

        inspectionResult = result[0];
      }

      this.endLogging(commonLoggerObj, messageObj);
      return inspectionResult;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to check if inspection exists for part detail ID
   * @description Checks if an active inspection already exists for the given part detail ID.
   * Optionally excludes a specific inspection ID from the check (useful for update operations).
   * @function checkInspectionExistsByPartDetailId
   * @param {Object} payload - Criteria payload
   * @param {number} payload.partDetailId - Part detail ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.excludeInspectionId - Optional inspection ID to exclude from check
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object|null>} Inspection record or null if not found
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  checkInspectionExistsByPartDetailId = async (payload, correlationId, db) => {
    try {
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_purchase_order_part_detail_id: payload.partDetailId,
        status: ACTIVE
      };

      // Exclude the current inspection ID if provided (for update operations)
      if (payload.excludeInspectionId) {
        whereCondition.id = {
          not: payload.excludeInspectionId
        };
      }

      const inspectionList = await this.fetchAllRecord({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_MODEL,
        data: whereCondition,
        joins: {
          select: {
            id: true,
            fk_eqms_purchase_order_part_detail_id: true,
            status: true
          }
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      return inspectionList && inspectionList.length > 0 ? inspectionList[0] : null;
    } catch (error) {
      logger.error({
        uniqueId: correlationId,
        message: `Error checking inspection existence: ${error.message}`,
        moduleName: MODULE_NAME
      });
      return null;
    }
  };

  /**
   * Repository method to find sanity check inspection spec result by inspection ID and specification detail ID
   * @description Finds existing spec result for a given inspection and specification detail
   * @function findSanityCheckInspectionSpecResult
   * @param {Object} payload - Criteria payload
   * @param {number} payload.sanityCheckInspectionId - Sanity check inspection ID
   * @param {number} payload.specificationDetailId - Specification detail ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object|null>} Spec result record or null if not found
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  findSanityCheckInspectionSpecResult = async (payload, correlationId, db) => {
    try {
      const whereCondition = {
        eqms_tenant_key: parseInt(payload.tenantKey),
        fk_eqms_organization_id: parseInt(payload.organizationId),
        fk_eqms_sanity_check_inspection_id: parseInt(payload.sanityCheckInspectionId),
        status: ACTIVE
      };

      const joins = {
        select: {
          id: true,
          fk_eqms_sanity_check_inspection_id: true,
          fk_eqms_sanity_spec_checklist_detail_id: true,
          observation: true,
          fk_eqms_verification_result_lk_id: true,
          status: true
        }
      };

      const specResultList = await this.fetchAllRecord({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_SPEC_RESULTS_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      return specResultList.length > 0 ? specResultList[0] : null;
    } catch (error) {
      logger.error({
        uniqueId: correlationId,
        message: `Error finding spec result: ${error.message}`,
        moduleName: MODULE_NAME
      });
      return null;
    }
  };

  /**
   * Repository method to insert sanity check inspection spec results
   * @description Inserts specification results for sanity check inspection
   * @function insertSanityCheckInspectionSpecResults
   * @param {Object} payload - Spec results payload
   * @param {number} payload.sanityCheckInspectionId - Sanity check inspection ID
   * @param {Array} payload.specifications - Array of specification objects
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.createdBy - User ID creating the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Array of inserted spec result records
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  insertSanityCheckInspectionSpecResults = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      INSERT_SANITY_CHECK_INSPECTION_SPEC_RESULTS,
      INSERT
    );
    try {
      const { sanityCheckInspectionId, specifications, tenantKey, organizationId, createdBy } =
        payload;

      if (!sanityCheckInspectionId) {
        throw new Error('sanityCheckInspectionId is required for inserting spec results');
      }

      const currentDateTime = new Date();
      const specResultRecords = specifications.map(spec => ({
        eqms_tenant_key: parseInt(tenantKey),
        fk_eqms_organization_id: parseInt(organizationId),
        fk_eqms_sanity_check_inspection_id: parseInt(sanityCheckInspectionId),
        fk_eqms_sanity_spec_checklist_detail_id:
          spec.specification_detail_id != null ? parseInt(spec.specification_detail_id) : null,
        observation: spec.observation || null,
        fk_eqms_verification_result_lk_id: spec.result_id != null ? parseInt(spec.result_id) : null,
        status: spec.status !== null && spec.status !== undefined ? parseInt(spec.status) : ACTIVE,
        created_date: currentDateTime,
        created_by: parseInt(createdBy),
        modified_date: currentDateTime,
        modified_by: parseInt(createdBy)
      }));

      const result = await this.createRecord({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_SPEC_RESULTS_MODEL,
        data: specResultRecords,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);
      return result;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to update sanity check inspection spec results iteratively
   * @description Updates multiple specification results using iterative update method from base repo
   * @function updateSanityCheckInspectionSpecResultsIterative
   * @param {Object} payload - Spec results payload
   * @param {Array} payload.specifications - Array of specification objects with existing IDs
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.modifiedBy - User ID modifying the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Array of updated spec result records
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  updateSanityCheckInspectionSpecResultsIterative = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPDATE_SANITY_CHECK_INSPECTION_SPEC_RESULTS,
      UPDATE
    );
    try {
      const { specifications, tenantKey, organizationId, modifiedBy } = payload;
      const currentDateTime = new Date();

      // Prepare payload array for iterative update
      const updatePayload = specifications.map(item => ({
        data: {
          observation: item.observation || null,
          fk_eqms_verification_result_lk_id:
            item.result_id !== null ? parseInt(item.result_id) : null,
          modified_by: parseInt(modifiedBy),
          modified_date: currentDateTime,
          ...(item.status !== null && item.status !== undefined
            ? { status: parseInt(item.status) }
            : {})
        },
        condition: {
          fk_eqms_sanity_spec_checklist_detail_id: parseInt(item.specification_detail_id),
          eqms_tenant_key: parseInt(tenantKey),
          fk_eqms_organization_id: parseInt(organizationId)
        }
      }));

      // Use iterative update method from base repository
      const result = await this.iterativeMultiRecordsUpdateWithTransaction({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_SPEC_RESULTS_MODEL,
        payload: updatePayload,
        modifiedBy: parseInt(modifiedBy),
        modifiedDate: currentDateTime,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);
      return result;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to insert sanity check inspection supporting files
   * @description Inserts supporting file records for sanity check inspection
   * @function insertSanityCheckInspectionSupportingFiles
   * @param {Object} payload - Supporting files payload
   * @param {number} payload.sanityCheckInspectionId - Sanity check inspection ID
   * @param {Array} payload.documentUpload - Array of uploaded document objects
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.createdBy - User ID creating the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Array of inserted file records
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  insertSanityCheckInspectionSupportingFiles = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      INSERT_SANITY_CHECK_INSPECTION_SUPPORTING_FILES,
      INSERT
    );
    try {
      const { sanityCheckInspectionId, documentUpload, tenantKey, organizationId, createdBy } =
        payload;

      let insertedData = [];

      if (documentUpload && documentUpload.length > 0) {
        const currentDateTime = new Date();
        const fileRecords = documentUpload.map(file => ({
          eqms_tenant_key: tenantKey,
          fk_eqms_organization_id: organizationId,
          fk_eqms_sanity_check_inspection_id: sanityCheckInspectionId,
          fk_eqms_file_id: file.asset_id || file.file_id,
          status: ACTIVE,
          created_date: currentDateTime,
          created_by: createdBy,
          modified_date: currentDateTime,
          modified_by: createdBy
        }));

        insertedData = await this.createRecord({
          prisma: db,
          model: SANITY_CHECK_INSPECTION_SUPPORTING_FILES_MODEL,
          data: fileRecords,
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });
      }

      this.endLogging(commonLoggerObj, messageObj);
      return insertedData;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to fetch read-only part details by purchase order ID and part detail ID
   * @description Fetches part details by joining from purchase order table including part type,
   * part sub class, order quantity, safety/critical, part category sub type, part category,
   * PO reference number, AQL, vendor information and all purchase order details
   * @function findPartDetailsByPurchaseOrderAndPartNumber
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.purchaseOrderId - Purchase order ID
   * @param {number} payload.partDetailId - Part detail ID (purchase order part detail id)
   * @param {number=} payload.partNumberId - Optional part number ID (part_lk id) for additional filtering
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object|null>} Purchase order with filtered part detail or null if not found
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  findPartDetailsByPurchaseOrderAndPartNumber = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      'findPartDetailsByPurchaseOrderAndPartNumber',
      FETCH
    );
    try {
      const whereCondition = this.buildBaseWhereCondition(
        payload.tenantKey,
        payload.organizationId
      );
      whereCondition.id = payload.purchaseOrderId;

      // Build part detail where clause - filter by part detail ID (eqms_purchase_order_part_detail.id)
      const partDetailWhereClause = this.buildBaseWhereCondition(
        payload.tenantKey,
        payload.organizationId
      );
      partDetailWhereClause.id = payload.partDetailId; // Filter eqms_purchase_order_part_detail table by its ID

      // Build part_lk where clause conditionally
      const partLkWhereClause = payload.partNumberId
        ? {
            ...this.buildBaseWhereCondition(payload.tenantKey, payload.organizationId),
            id: payload.partNumberId
          }
        : {};

      const joins = {
        select: {
          id: true,
          po_number: true,
          po_date: true,
          tentative_delivery_date: true,
          quotation_reference: true,
          fk_eqms_status_lk_id: true,
          fk_eqms_purchase_order_type_lk_id: true,
          fk_eqms_vendor_id: true,
          total_ex_work: true,
          packaging_transport: true,
          gst: true,
          total_amount: true,
          eqms_purchase_order_type_lk: {
            select: {
              id: true,
              ref_id: true,
              order_type_name: true
            }
          },
          eqms_vendors: {
            select: {
              id: true,
              encrypted_vendor_name: true,
              eqms_vendor_type_lk: {
                select: {
                  id: true,
                  ref_id: true,
                  vendor_type: true
                }
              }
            }
          },
          eqms_purchase_order_part_detail: {
            where: partDetailWhereClause,
            select: {
              id: true,
              quantity: true,
              unit_rate: true,
              price: true,
              fk_eqms_status_lk_id: true,
              eqms_part_lk: {
                ...(payload.partNumberId ? { where: partLkWhereClause } : {}),
                select: {
                  id: true,
                  part_number: true,
                  part_name: true,
                  aql: true,
                  type: true,
                  eqms_part_category: {
                    select: {
                      id: true,
                      part_category_name: true,
                      description: true,
                      eqms_part_category_subclass_lk: {
                        select: {
                          id: true,
                          part_category_subclass: true,
                          eqms_part_subcategory_type_lk: {
                            select: {
                              id: true,
                              part_subcategory_type: true,
                              eqms_part_category_type_lk: {
                                select: {
                                  id: true,
                                  part_category_type: true
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      };

      const purchaseOrderList = await this.fetchAllRecord({
        prisma: db,
        model: PURCHASE_ORDER_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);
      return purchaseOrderList;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };

  /**
   * Repository method to delete sanity check inspection
   * @description Deletes sanity check inspection record (soft delete by setting status to inactive)
   * @function deleteSanityCheckInspection
   * @param {Object} payload - Delete payload
   * @param {number} payload.sanityCheckInspectionId - Sanity check inspection ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.modifiedBy - User ID deleting the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Deleted record
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  deleteSanityCheckInspection = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      DELETE_SANITY_CHECK_INSPECTION,
      DELETE
    );
    try {
      const currentDateTime = new Date();
      const updateData = {
        status: 0, // Inactive status
        modified_by: payload.modifiedBy,
        modified_date: currentDateTime
      };

      const condition = this.buildBaseWhereCondition(payload.tenantKey, payload.organizationId);
      condition.id = payload.sanityCheckInspectionId;

      const result = await this.updateRecord({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_MODEL,
        data: updateData,
        condition,
        modifiedBy: payload.modifiedBy,
        modifiedDate: currentDateTime,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);
      return result;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  };
  /**
   * Repository method to update sanity check inspection supporting files status
   * @description Updates supporting file records to inactive status for given file IDs
   * @function updateSanityCheckInspectionSupportingFiles
   * @param {Object} payload - Update payload
   * @param {Array<number>} payload.fileIds - Array of file IDs to update (already parsed)
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.modifiedBy - User ID modifying the records
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Update result with success status and updated count
   * @throws {Error} If validation fails or database operation fails
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  updateSanityCheckInspectionSupportingFiles = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPDATE_SANITY_CHECK_INSPECTION_SUPPORTING_FILES,
      UPDATE
    );
    try {
      const { fileIds, tenantKey, organizationId, modifiedBy } = payload;

      // Validate fileIds is an array with numeric values
      if (!Array.isArray(fileIds) || fileIds.length === 0) {
        this.endLogging(commonLoggerObj, messageObj);
        return { success: true, updatedCount: 0 };
      }

      // Validate and sanitize file IDs - ensure they are all numbers
      const validFileIds = fileIds
        .map(id => {
          const numId = typeof id === 'string' ? parseInt(id, 10) : id;
          return Number.isInteger(numId) && numId > 0 ? numId : null;
        })
        .filter(id => id !== null);

      if (validFileIds.length === 0) {
        this.endLogging(commonLoggerObj, messageObj);
        return { success: true, updatedCount: 0 };
      }

      const currentDateTime = new Date();
      const updateData = {
        status: INACTIVE,
        modified_by: modifiedBy,
        modified_date: currentDateTime
      };
      const where = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_file_id: { in: validFileIds }
      };

      await this.updateRecord({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_SUPPORTING_FILES_MODEL,
        data: updateData,
        condition: where,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);
      return { success: true, updatedCount: validFileIds.length };
    } catch (error) {
      this.handleError(commonLoggerObj, error);
      throw error;
    }
  };

  /**
   * Helper method to build joins structure starting from purchase order
   * @description Creates join structure from purchase order to checklist, part details, and inspections
   * @private
   * @function buildPurchaseOrderJoins
   * @param {Object} payload - Payload containing tenantKey and organizationId
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {boolean} includeSpecResults - Whether to include specification results (default: true)
   * @param {boolean} includeSupportingFiles - Whether to include supporting files (default: true)
   * @param {boolean} includePartDetails - Whether to include full part details with categories (default: true)
   * @returns {Object} Prisma join structure starting from purchase order
   * @author Aruna Swaminathan
   * @created 18-11-2025
   * @classification Confidential
   */
  buildPurchaseOrderJoins = (
    payload,
    includeSpecResults = true,
    includeSupportingFiles = true,
    includePartDetails = true
  ) => {
    const joins = {
      select: {
        id: true,
        po_number: true,
        po_date: true,
        eqms_vendors: {
          select: {
            id: true,
            encrypted_vendor_name: true,
            eqms_vendor_type_lk: {
              select: {
                id: true,
                ref_id: true,
                vendor_type: true
              }
            }
          }
        },
        eqms_sanity_spec_checklist: {
          where: {
            eqms_tenant_key: payload.tenantKey,
            fk_eqms_organization_id: payload.organizationId,
            eqms_status_lk: {
              slug: ACTIVE_SLUG
            }
          },
          select: {
            id: true,
            eqms_sanity_spec_checklist_applicable_group: {
              where: {
                status: ACTIVE
              },
              orderBy: {
                display_order: 'asc'
              },
              select: {
                id: true,
                display_order: true,
                eqms_sanity_spec_checklist_group_lk: {
                  select: {
                    id: true,
                    group_name: true
                  }
                },
                eqms_sanity_spec_checklist_detail: {
                  where: {
                    fk_eqms_status_lk_id: ACTIVE
                  },
                  orderBy: {
                    display_order: 'asc'
                  },
                  select: {
                    id: true,
                    specification: true,
                    display_order: true,
                    eqms_sanity_spec_checklist_applicable_group: {
                      select: {
                        id: true,
                        display_order: true,
                        eqms_sanity_spec_checklist_group_lk: {
                          select: {
                            id: true,
                            group_name: true
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        eqms_purchase_order_part_detail: {
          select: {
            id: true,
            quantity: true,
            eqms_part_lk: {
              select: {
                ref_id: true,
                part_number: true
              }
            },
            eqms_sanity_check_inspection: {
              where: {
                eqms_tenant_key: payload.tenantKey,
                fk_eqms_organization_id: payload.organizationId
              },
              select: {
                id: true,
                fk_eqms_purchase_order_part_detail_id: true,
                supply_reference_number: true,
                supply_received: true,
                remarks: true,
                status: true,
                created_date: true,
                created_by: true,
                modified_date: true,
                modified_by: true
              }
            }
          }
        }
      }
    };

    // Add part details with full category hierarchy if requested
    if (includePartDetails) {
      joins.select.eqms_purchase_order_part_detail.select.eqms_part_lk = {
        select: {
          id: true,
          part_number: true,
          aql: true,
          type: true,
          eqms_part_category: {
            where: {
              eqms_tenant_key: payload.tenantKey,
              fk_eqms_organization_id: payload.organizationId
            },
            select: {
              id: true,
              part_category_name: true,
              eqms_part_category_subclass_lk: {
                select: {
                  id: true,
                  part_category_subclass: true,
                  eqms_part_subcategory_type_lk: {
                    select: {
                      id: true,
                      part_subcategory_type: true,
                      eqms_part_category_type_lk: {
                        select: {
                          id: true,
                          part_category_type: true
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      };
    }

    // Add specification results if requested
    if (includeSpecResults) {
      joins.select.eqms_purchase_order_part_detail.select.eqms_sanity_check_inspection.select.eqms_sanity_check_inspection_spec_results =
        {
          where: {
            status: ACTIVE
          },
          select: {
            id: true,
            fk_eqms_sanity_spec_checklist_detail_id: true,
            observation: true,
            fk_eqms_verification_result_lk_id: true,
            status: true,
            eqms_sanity_spec_checklist_detail: {
              where: {
                fk_eqms_status_lk_id: ACTIVE
              },
              select: {
                id: true,
                specification: true,
                display_order: true,
                eqms_sanity_spec_checklist_applicable_group: {
                  select: {
                    id: true,
                    display_order: true,
                    eqms_sanity_spec_checklist_group_lk: {
                      select: {
                        id: true,
                        group_name: true
                      }
                    }
                  }
                }
              }
            }
          }
        };
    }

    // Add supporting files if requested
    if (includeSupportingFiles) {
      joins.select.eqms_purchase_order_part_detail.select.eqms_sanity_check_inspection.select.eqms_sanity_check_inspection_supporting_files =
        {
          where: {
            status: ACTIVE
          },
          select: {
            id: true,
            fk_eqms_file_id: true,
            status: true
          }
        };
    }

    return joins;
  };

  /**
   * Repository method to fetch purchase order ID by part detail ID
   * @description
   * Fetches purchase_order_id from eqms_purchase_order_part_detail table where status is active
   * @function findPurchaseOrderIdByPartDetailId
   * @param {Object} payload - Query payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.partDetailId - Part detail ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<number|null>} Purchase order ID or null if not found
   * @throws {Error} If database operation fails
   * @author Venkata Surya
   * @created 03-12-2025
   * @classification Confidential
   */
  findPurchaseOrderIdByPartDetailId = async (payload, correlationId, db) => {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_PURCHASE_ORDER_ID_BY_PART_DETAIL_ID,
      FETCH
    );

    try {
      // First, get the active status ID using fetchIdUsingSlug
      const statusRecord = await this.fetchIdUsingSlug({
        prisma: db,
        model: STATUS_LK_MODEL,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          slug: 'active',
          status: ACTIVE
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      if (!statusRecord?.ref_id) {
        this.endLogging(commonLoggerObj, messageObj);
        return null;
      }

      const activeStatusId = statusRecord.ref_id;

      // Build where condition for purchase order part detail
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        id: payload.partDetailId,
        fk_eqms_status_lk_id: activeStatusId
      };

      // Fetch the purchase order part detail record
      const record = await this.fetchRecord({
        prisma: db,
        model: PURCHASE_ORDER_PART_DETAIL_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      this.endLogging(commonLoggerObj, messageObj);

      return record?.fk_eqms_purchase_order_id || null;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
      throw error;
    }
  };
}

export default new SanityCheckInspectionRepository();
