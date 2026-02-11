/**
 * File Name: sanity-check-inspection-service.js
 * Description: Service layer for sanity check inspection business logic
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
import sanityCheckInspectionRepository from '../repositories/sanity-check-inspection-repository.js';
import errorHelper from '../helpers/error-helpers.js';
import {
  documentUploadHelper,
  deleteDocument,
  updateFileData,
  fetchFileDocument
} from '../helpers/document-helper.js';
import { decryptData } from '../utils/encryption.js';
import { fetchSecrets } from '../helpers/fetch-secrets-by-lambda.js';
import { SanityCheckInspectionResponseDTO } from '../DTOs/sanity-check-inspection-dto.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import {
  createWorkflowInstanceForContext,
  setupMenuPermissionsAndActionControl
} from '../helpers/workflow-action-instance-helper.js';
import { getMenuPermissionsStrict } from '../helpers/permissions-helper.js';
import workflowActionService from './workflow-action-service.js';
import workflowActionRepository from '../repositories/workflow-action-repository.js';
import toSlug from '../helpers/slug-helper.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: {
    GET_SANITY_CHECK_INSPECTION_LIST,
    GET_SANITY_CHECK_INSPECTION_BY_ID,
    UPSERT_SANITY_CHECK_INSPECTION,
    DELETE_SANITY_CHECK_INSPECTION,
    FILTER_BY_WORKFLOW_STATUS
  },
  ERROR_MESSAGES: { INSPECTION_ALREADY_EXISTS },
  PURCHASE_ORDER_ID_KEY,
  PURCHASE_ORDER_PART_DETAIL_ID
} = sanityCheckInspectionConstants;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE, DELETE, UPSERT }
  },
  STATUS_VALUE: { ACTIVE },
  INDEXES: { ZERO },
  CONDITIONS: { EMPTY_ARRAY_LENGTH },
  CACHE: { CACHE_PREFIX },
  LAMBDA_CONFIG: { KMS_KEY_SUFFIX, TENANT_APP, TENANT_KEY },
  RESOURCE_TYPE: { DEK },
  HTTP_STATUS: { DATA_CONFLICT },
  ACTION: { SAVE, CANCEL, VIEW }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;
const {
  MENU_SLUG: { SANITY_CHECK_INSPECTION },
  CONTEXT_TYPES
} = menuSlugConstants;

class SanityCheckInspectionService {
  /**
   * Extracts the first purchase order and transforms part detail from array to single object
   * @description Business logic to extract first purchase order and transform part detail structure
   * @private
   * @function extractFirstPurchaseOrderWithPartDetail
   * @param {Array} purchaseOrderList - Array of purchase orders
   * @returns {Object|null} First purchase order with transformed part detail or null
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  extractFirstPurchaseOrderWithPartDetail = purchaseOrderList => {
    if (!purchaseOrderList || purchaseOrderList.length === 0) {
      return null;
    }

    const firstPurchaseOrder = purchaseOrderList[0];
    return {
      ...firstPurchaseOrder,
      eqms_purchase_order_part_detail:
        firstPurchaseOrder.eqms_purchase_order_part_detail &&
          firstPurchaseOrder.eqms_purchase_order_part_detail.length > 0
          ? firstPurchaseOrder.eqms_purchase_order_part_detail[0]
          : null
    };
  };

  /**
   * Filters out null purchase orders and null part details
   * @description Business logic to filter null values to prevent null pointer exceptions
   * @private
   * @function filterNullPurchaseOrdersAndPartDetails
   * @param {Array} purchaseOrderList - Array of purchase orders
   * @returns {Array} Filtered array with null values removed
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  filterNullPurchaseOrdersAndPartDetails = purchaseOrderList => {
    if (!Array.isArray(purchaseOrderList)) {
      return [];
    }

    return purchaseOrderList
      .filter(purchaseOrder => purchaseOrder !== null && purchaseOrder !== undefined)
      .map(purchaseOrder => {
        // Filter out null part details within each purchase order
        if (purchaseOrder.eqms_purchase_order_part_detail) {
          const filteredPartDetails = Array.isArray(purchaseOrder.eqms_purchase_order_part_detail)
            ? purchaseOrder.eqms_purchase_order_part_detail.filter(
              partDetail => partDetail !== null && partDetail !== undefined
            )
            : [];
          return {
            ...purchaseOrder,
            eqms_purchase_order_part_detail: filteredPartDetails
          };
        }
        return purchaseOrder;
      });
  };

  /**
   * Gets the menu slug and context type constants for sanity check inspection
   * @description Helper method to avoid duplication of menu slug constants
   * @private
   * @function getDraftContextConstants
   * @returns {Object} Object containing menuSlug and contextType
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getDraftContextConstants = () => {
    return {
      menuSlug: menuSlugConstants.MENU_SLUG.SANITY_CHECK_INSPECTION,
      contextType: menuSlugConstants.CONTEXT_TYPES.SANITY_CHECK_INSPECTION
    };
  };

  /**
   * Service method to fetch sanity check inspection list
   * @description Fetches list of sanity check inspections with optional filters
   * @function getSanityCheckInspectionList
   * @param {Object} payload - Transformed request payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.status - Optional status filter
   * @param {number=} payload.purchaseOrderId - Optional purchase order ID filter
   * @param {number=} payload.partDetailId - Optional part detail ID filter
   * @param {number=} payload.vendorId - Optional vendor ID filter
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Array of transformed sanity check inspection records
   * @throws {Error} If database operation fails
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getSanityCheckInspectionList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GET_SANITY_CHECK_INSPECTION_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      let inspectionList = await sanityCheckInspectionRepository.findSanityCheckInspectionList(
        payload,
        correlationId,
        db
      );

      // Decrypt vendor names if inspection list is not empty
      if (inspectionList && inspectionList.length > EMPTY_ARRAY_LENGTH) {
        const cacheKey = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
        const loggerPayload = {
          correlationId,
          moduleName: MODULE_NAME,
          methodType: SERVICE
        };

        const { decryptedData: encryptionKey } = await fetchSecrets(
          { ...loggerPayload },
          payload.tenantKey,
          cacheKey,
          DEK,
          TENANT_APP,
          TENANT_KEY
        );

        // Decrypt vendor names in parallel for better performance
        inspectionList = await Promise.all(
          inspectionList.map(async item => {
            if (item.vendor_name) {
              item.vendor_name = await decryptData(item.vendor_name, encryptionKey, loggerPayload);
            }
            return item;
          })
        );
      }
      inspectionList = await this.filterDataFromWorkflowApproved(
        payload,
        inspectionList,
        db,
        correlationId,
        CONTEXT_TYPES.SANITY_CHECK_INSPECTION,
        PURCHASE_ORDER_ID_KEY,
        PURCHASE_ORDER_ID_KEY
      );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return inspectionList;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Service method to fetch sanity check inspection by ID with file enrichment
   * @description Fetches single sanity check inspection with spec results and supporting files,
   * enriching supporting files with DMS document data. Handles two scenarios:
   * 1. If sanity_check_inspection_id is provided, fetches all data from inspection
   * 2. If purchase_order_id and part_number_id are provided, fetches read-only fields
   * @function getSanityCheckInspectionById
   * @param {Object} payload - Transformed request payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.sanityCheckInspectionId - Optional sanity check inspection ID
   * @param {number=} payload.purchaseOrderId - Optional purchase order ID filter
   * @param {number=} payload.partDetailId - Optional part detail ID filter
   * @param {number=} payload.partNumberId - Optional part number ID (for read-only scenario)
   * @param {string} payload.authorization - Authorization token
   * @param {string} payload.rbacToken - RBAC token
   * @param {number} payload.roleId - Role ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Transformed response with enriched file data
   * @throws {Error} If database operation or file fetch fails
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getSanityCheckInspectionById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GET_SANITY_CHECK_INSPECTION_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      let getInspectionResponse;
      if (payload.sanityCheckInspectionId) {
        getInspectionResponse = await this.handleFetchByInspectionId(
          payload,
          correlationId,
          db,
          commonLoggerObj,
          messageObj
        );
      } else if (payload.purchaseOrderId && payload.partDetailId) {
        getInspectionResponse = await this.handleFetchByPurchaseOrderAndPart(
          payload,
          correlationId,
          db,
          commonLoggerObj,
          messageObj
        );
      }
      const actionControl = await setupMenuPermissionsAndActionControl({
        payload,
        correlationId,
        menuSlug: SANITY_CHECK_INSPECTION,
        contextType: CONTEXT_TYPES.SANITY_CHECK_INSPECTION,
        contextId: payload.purchaseOrderId,
        payloadMappings: {
          uniqueId: payload.partDetailId
        },
        db, // or prisma: prisma
        dynamicTask: true // optional, defaults to true
      });
      if (getInspectionResponse?.draft === true) {
        actionControl.action_control = {
          permissions: [
            { action: SAVE },
            { action: CANCEL },
            { action: VIEW }
          ]
        };
      }
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return { getInspectionResponse, actionControl };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Fetches inspection data by sanity check inspection ID
   * @description Handles draft check and fetches inspection data from repository
   * @private
   * @function fetchInspectionById
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object|null>} Inspection data or null
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  fetchInspectionById = async (payload, correlationId, db) => {
    const { menuSlug, contextType } = this.getDraftContextConstants();
    const draftData = await this.checkDraftData(
      payload,
      correlationId,
      db,
      menuSlug,
      contextType,
      payload.sanityCheckInspectionId
    );

    if (draftData) {
      return { ...draftData, draft: true };
    }

    const rawInspectionData = await sanityCheckInspectionRepository.findSanityCheckInspectionById(
      payload,
      correlationId,
      db
    );

    // DTO method already handles empty arrays, so only check for null/undefined
    if (!rawInspectionData) {
      return null;
    }

    // Business Logic: Filter out null purchase orders and null part details
    // to prevent null pointer exceptions
    const filteredPurchaseOrderList =
      this.filterNullPurchaseOrdersAndPartDetails(rawInspectionData);

    // Transform raw data to DTO format
    const inspectionData = SanityCheckInspectionResponseDTO.getSanityCheckInspectionByIdResponseDTO(
      filteredPurchaseOrderList,
      null,
      payload.partDetailId || null,
      payload.sanityCheckInspectionId || null
    );

    if (!inspectionData) {
      return null;
    }
    // enrichSupportingFilesWithDMSData handles null/undefined supporting_files internally
    await this.enrichSupportingFilesWithDMSData(inspectionData, payload, correlationId);
    return inspectionData;
  };

  /**
   * Prepares and returns inspection data with vendor decryption
   * @description Common helper method to decrypt vendor name and return formatted response
   * @private
   * @function prepareAndReturnInspectionData
   * @param {Object|null} inspectionData - Inspection data object or null
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @returns {Promise<Array<Object>|null>} Inspection data array or null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  prepareAndReturnInspectionData = async (
    inspectionData,
    payload,
    correlationId,
    commonLoggerObj,
    messageObj
  ) => {
    if (!inspectionData) {
      return this.endLogAndReturn(commonLoggerObj, messageObj, null);
    }
    await this.decryptVendorNameIfPresent(inspectionData, payload, correlationId);
    return this.endLogAndReturn(commonLoggerObj, messageObj, [inspectionData]);
  };

  /**
   * Handles fetch by inspection ID scenario
   * @description Refactored method to handle fetching by inspection ID
   * @private
   * @function handleFetchByInspectionId
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @returns {Promise<Array<Object>|null>} Inspection data array or null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  handleFetchByInspectionId = async (payload, correlationId, db, commonLoggerObj, messageObj) => {
    // Fetch by inspection ID - return detailed single inspection
    const inspectionData = await this.fetchInspectionById(payload, correlationId, db);
    if (inspectionData?.draft === true) {
      return inspectionData;
    };

    return await this.prepareAndReturnInspectionData(
      inspectionData,
      payload,
      correlationId,
      commonLoggerObj,
      messageObj
    );
  };

  /**
   * Handles fetch by purchase order and part detail scenario
   * @description Refactored method to handle fetching by purchase order and part detail
   * @private
   * @function handleFetchByPurchaseOrderAndPart
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @returns {Promise<Array<Object>|null>} Inspection data array or null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  handleFetchByPurchaseOrderAndPart = async (
    payload,
    correlationId,
    db,
    commonLoggerObj,
    messageObj
  ) => {
    // Fetch by purchase order and part detail - return detailed structure with all information
    const rawInspectionData = await sanityCheckInspectionRepository.findSanityCheckInspectionById(
      payload,
      correlationId,
      db
    );

    // Business Logic: Filter out null purchase orders and null part details
    // to prevent null pointer exceptions
    const filteredPurchaseOrderList =
      this.filterNullPurchaseOrdersAndPartDetails(rawInspectionData);

    // Check if we have inspection data
    const hasInspectionData =
      Array.isArray(filteredPurchaseOrderList) && filteredPurchaseOrderList.length > 0;

    let inspectionData;
    if (!hasInspectionData) {
      // If no inspections exist, fetch purchase order/part detail info
      inspectionData = await this.fetchPartDetailsWithoutInspection(payload, correlationId, db);

      if (!inspectionData) {
        return this.endLogAndReturn(commonLoggerObj, messageObj, null);
      }
    } else {
      // Transform to detailed structure with all information
      inspectionData = SanityCheckInspectionResponseDTO.getSanityCheckInspectionByIdResponseDTO(
        filteredPurchaseOrderList,
        null,
        payload.partDetailId || null,
        null
      );
      const { menuSlug, contextType } = this.getDraftContextConstants();
      const draftData = await this.checkDraftData(
        payload,
        correlationId,
        db,
        menuSlug,
        contextType,
        payload.partDetailId
      );

      if (draftData) {
        return { ...draftData, draft: true };
      }
    }

    if (!inspectionData) {
      return this.endLogAndReturn(commonLoggerObj, messageObj, null);
    }

    // Enrich supporting files with DMS data if inspection exists
    if (hasInspectionData && inspectionData?.supporting_files) {
      await this.enrichSupportingFilesWithDMSData(inspectionData, payload, correlationId);
    }

    // Use common method to decrypt vendor name and return
    return await this.prepareAndReturnInspectionData(
      inspectionData,
      payload,
      correlationId,
      commonLoggerObj,
      messageObj
    );
  };

  /**
   * Handles invalid request scenario
   * @description Returns null for invalid requests
   * @private
   * @function handleInvalidRequest
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @returns {null} Always returns null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  handleInvalidRequest = (commonLoggerObj, messageObj) => {
    return this.endLogAndReturn(commonLoggerObj, messageObj, null);
  };

  /**
   * Fetches part details when no inspections exist
   * @description Extracted fallback logic for fetching part details without inspection
   * @private
   * @function fetchPartDetailsWithoutInspection
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object|null>} Inspection data or null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  fetchPartDetailsWithoutInspection = async (payload, correlationId, db) => {
    // If no inspections exist, fetch purchase order/part detail info and return detailed structure with null inspection
    const purchaseOrderList =
      await sanityCheckInspectionRepository.findPartDetailsByPurchaseOrderAndPartNumber(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          purchaseOrderId: payload.purchaseOrderId,
          partDetailId: payload.partDetailId,
          partNumberId: payload.partNumberId
        },
        correlationId,
        db
      );

    // Business Logic: Extract the first purchase order and transform part detail from array to single object
    const rawPartDetails = this.extractFirstPurchaseOrderWithPartDetail(purchaseOrderList);

    if (!rawPartDetails) {
      return null;
    }

    // Transform to detailed structure using the purchase order response DTO
    return SanityCheckInspectionResponseDTO.getSanityCheckInspectionFromPurchaseOrderResponseDTO(
      rawPartDetails,
      payload.partDetailId || null
    );
  };

  /**
   * Fetches inspection data by purchase order and part detail
   * @description Fetches read-only fields from purchase order
   * @private
   * @function fetchInspectionByPurchaseOrder
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object|null>} Inspection data or null
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  fetchInspectionByPurchaseOrder = async (payload, correlationId, db) => {
    const purchaseOrderList =
      await sanityCheckInspectionRepository.findPartDetailsByPurchaseOrderAndPartNumber(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          purchaseOrderId: payload.purchaseOrderId,
          partDetailId: payload.partDetailId,
          partNumberId: payload.partNumberId
        },
        correlationId,
        db
      );

    // Business Logic: Extract the first purchase order and transform part detail from array to single object
    const rawPartDetails = this.extractFirstPurchaseOrderWithPartDetail(purchaseOrderList);

    if (!rawPartDetails) {
      return null;
    }

    return SanityCheckInspectionResponseDTO.getSanityCheckInspectionFromPurchaseOrderResponseDTO(
      rawPartDetails
    );
  };

  /**
   * Decrypts vendor name if present in inspection data
   * @description Helper method to decrypt vendor name using encryption key
   * @private
   * @function decryptVendorNameIfPresent
   * @param {Object} inspectionData - Inspection data object
   * @param {Object} payload - Request payload with tenant key
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  decryptVendorNameIfPresent = async (inspectionData, payload, correlationId) => {
    if (!inspectionData?.vendor_name) {
      return;
    }

    const cacheKey = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
    const loggerPayload = {
      correlationId,
      moduleName: MODULE_NAME,
      methodType: SERVICE
    };

    const { decryptedData: encryptionKey } = await fetchSecrets(
      { ...loggerPayload },
      payload.tenantKey,
      cacheKey,
      DEK,
      TENANT_APP,
      TENANT_KEY
    );

    inspectionData.vendor_name = await decryptData(
      inspectionData.vendor_name,
      encryptionKey,
      loggerPayload
    );
  };

  /**
   * Decrypts vendor name in grouped data structure
   * @description Helper method to decrypt vendor name in grouped purchase order structure
   * @private
   * @function decryptVendorNameInGroupedData
   * @param {Object} groupedData - Grouped purchase order data
   * @param {Object} payload - Request payload with tenant key
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  decryptVendorNameInGroupedData = async (groupedData, payload, correlationId) => {
    if (!groupedData?.vendor_name) {
      return;
    }

    const cacheKey = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
    const loggerPayload = {
      correlationId,
      moduleName: MODULE_NAME,
      methodType: SERVICE
    };

    const { decryptedData: encryptionKey } = await fetchSecrets(
      { ...loggerPayload },
      payload.tenantKey,
      cacheKey,
      DEK,
      TENANT_APP,
      TENANT_KEY
    );

    groupedData.vendor_name = await decryptData(
      groupedData.vendor_name,
      encryptionKey,
      loggerPayload
    );
  };

  /**
   * Builds grouped response from raw data without additional database call
   * @description Optimized method to build grouped structure from existing raw data
   * @private
   * @function buildGroupedResponseFromRawData
   * @param {Array|null} rawInspectionData - Raw inspection data (may be empty)
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Array} Grouped response array
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  buildGroupedResponseFromRawData = (rawInspectionData, payload, correlationId) => {
    // Try to extract purchase order info from raw data if available
    // This avoids a second database call
    if (rawInspectionData && Array.isArray(rawInspectionData) && rawInspectionData.length > 0) {
      const firstItem = rawInspectionData[0];
      const purchaseOrder = firstItem?.eqms_purchase_order_part_detail?.eqms_purchase_order;
      const partDetail = firstItem?.eqms_purchase_order_part_detail;

      if (purchaseOrder && partDetail) {
        const vendor = purchaseOrder.eqms_vendors;
        return [
          {
            purchase_order_id: purchaseOrder.id,
            purchase_order_number: purchaseOrder.po_number || null,
            purchase_order_date: purchaseOrder.po_date || null,
            vendor_id: vendor?.id || null,
            vendor_name: vendor?.encrypted_vendor_name || null,
            part_details: [
              {
                purchase_order_part_detail_id: partDetail.id,
                inspections: []
              }
            ]
          }
        ];
      }
    }

    // Return null to indicate we need to fetch purchase order info separately
    return null;
  };

  /**
   * Gets empty grouped response structure when no inspections exist
   * @description Creates empty grouped structure with purchase order and part detail info
   * @description NOTE: This method makes an additional database call. Use buildGroupedResponseFromRawData when possible.
   * @private
   * @function getEmptyGroupedResponse
   * @param {Object} payload - Request payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array>} Empty grouped response array
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  getEmptyGroupedResponse = async (payload, correlationId, db) => {
    // Fetch purchase order and part detail info to build empty structure
    const purchaseOrderList =
      await sanityCheckInspectionRepository.findPartDetailsByPurchaseOrderAndPartNumber(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          purchaseOrderId: payload.purchaseOrderId,
          partDetailId: payload.partDetailId,
          partNumberId: payload.partNumberId
        },
        correlationId,
        db
      );

    // Business Logic: Extract the first purchase order and transform part detail from array to single object
    const rawPartDetails = this.extractFirstPurchaseOrderWithPartDetail(purchaseOrderList);

    if (!rawPartDetails) {
      return [];
    }

    const purchaseOrder = rawPartDetails.eqms_purchase_order_part_detail?.eqms_purchase_order;
    const partDetail = rawPartDetails.eqms_purchase_order_part_detail;
    const vendor = purchaseOrder?.eqms_vendors;

    if (!purchaseOrder || !partDetail) {
      return [];
    }

    const groupedResponse = [
      {
        purchase_order_id: purchaseOrder.id,
        purchase_order_number: purchaseOrder.po_number || null,
        purchase_order_date: purchaseOrder.po_date || null,
        vendor_id: vendor?.id || null,
        vendor_name: vendor?.encrypted_vendor_name || null,
        part_details: [
          {
            purchase_order_part_detail_id: partDetail.id,
            inspections: []
          }
        ]
      }
    ];

    // Decrypt vendor name if present
    if (groupedResponse[0].vendor_name) {
      await this.decryptVendorNameInGroupedData(groupedResponse[0], payload, correlationId);
    }

    return groupedResponse;
  };

  /**
   * Helper method to end logging and return value
   * @description Reduces code duplication for logging and returning
   * @private
   * @function endLogAndReturn
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object for logging
   * @param {*} returnValue - Value to return
   * @returns {*} The return value
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  endLogAndReturn = (commonLoggerObj, messageObj, returnValue) => {
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
    return returnValue;
  };

  /**
   * Private method to enrich supporting files with DMS document data
   * @description Fetches file documents from DMS and enriches supporting_files array
   * @private
   * @function enrichSupportingFilesWithDMSData
   * @param {Object} inspectionData - Inspection data with supporting_files array
   * @param {Object} payload - Request payload with auth tokens
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  enrichSupportingFilesWithDMSData = async (inspectionData, payload, correlationId) => {
    if (!inspectionData) {
      return;
    }

    if (
      !inspectionData.supporting_files ||
      inspectionData.supporting_files.length === EMPTY_ARRAY_LENGTH
    ) {
      inspectionData.supporting_files = [];
      return;
    }

    // Extract file IDs from supporting_files
    const fileIds = inspectionData.supporting_files
      .map(file => file.file_id)
      .filter(fileId => fileId !== null);

    if (fileIds.length === EMPTY_ARRAY_LENGTH) {
      inspectionData.supporting_files = [];
      return;
    }

    // Fetch file documents from DMS
    const fileDocuments = await fetchFileDocument({
      payload: {
        tenantKey: payload.tenantKey,
        orgId: payload.organizationId,
        authorization: payload.authorization,
        fileId: fileIds,
        rbacToken: payload.rbacToken,
        roleId: payload.roleId
      },
      moduleName: MODULE_NAME,
      correlationId
    });

    // Create a map of file_id to file document for quick lookup
    const fileMap = new Map();
    if (fileDocuments && fileDocuments.length > EMPTY_ARRAY_LENGTH) {
      fileDocuments.forEach(fileDoc => {
        if (fileDoc.file_id) {
          fileMap.set(fileDoc.file_id, fileDoc);
        }
      });
    }

    // Replace supporting_files with enriched file documents
    inspectionData.supporting_files = inspectionData.supporting_files.map(file => {
      const fileDocument = fileMap.get(file.file_id);
      // Return the full DMS file document if found, otherwise return original structure
      return fileDocument || file;
    });
  };

  /**
   * Service method to upsert sanity check inspection
   * @description Orchestrates upsert operation including file handling and specification processing
   * @function upsertSanityCheckInspection
   * @param {Object} payload - Transformed request payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number=} payload.sanityCheckInspectionId - Optional inspection ID for update
   * @param {number} payload.partDetailId - Part detail ID
   * @param {string} payload.specifications - JSON string of specifications array
   * @param {string} payload.supplyReferenceNo - Supply reference number
   * @param {number} payload.supplyReceived - Supply received quantity
   * @param {string=} payload.remarks - Remarks
   * @param {number=} payload.status - Status
   * @param {Array} payload.files - Uploaded files
   * @param {string} payload.createMetaData - JSON string of file metadata
   * @param {string} payload.updateMetaData - JSON string of update metadata
   * @param {string|Array} payload.documentsToDelete - JSON string or array of file IDs to delete
   * @param {number} payload.createdBy - User ID creating the record
   * @param {number} payload.modifiedBy - User ID modifying the record
   * @param {string} payload.authorization - Authorization token
   * @param {string} payload.rbacToken - RBAC token
   * @param {number} payload.roleId - Role ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Upsert result with inspection record
   * @throws {Error} If file operations or database operations fail
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  upsertSanityCheckInspection = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_SANITY_CHECK_INSPECTION,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Check if inspection already exists for part_detail_id
      // Exclude current inspection ID if updating (to allow updates but prevent duplicates)
      if (payload.partDetailId) {
        const existingInspection =
          await sanityCheckInspectionRepository.checkInspectionExistsByPartDetailId(
            {
              partDetailId: payload.partDetailId,
              tenantKey: payload.tenantKey,
              organizationId: payload.organizationId,
              excludeInspectionId: payload.sanityCheckInspectionId || null
            },
            correlationId,
            db
          );

        if (existingInspection) {
          throw errorHelper.setErrorObj(DATA_CONFLICT, INSPECTION_ALREADY_EXISTS);
        }
      }

      // Parse specifications JSON string
      const specifications = this.parseSpecifications(payload.specifications);

      // Handle file deletion if requested
      if (payload.documentsToDelete) {
        await this.handleFileDeletion(payload, correlationId, db);
      }

      // Handle metadata update if requested
      if (payload.updateMetaData) {
        await this.handleMetadataUpdate(payload, correlationId);
      }

      // Handle file upload if files are provided
      let documentUpload = [];
      if (
        payload.createMetaData &&
        this.isValidJson(payload.createMetaData) &&
        Object.keys(JSON.parse(payload.createMetaData)).length > EMPTY_ARRAY_LENGTH
      ) {
        documentUpload = await this.handleFileUpload(payload, correlationId);
      }
      const contextId = payload.partDetailId || null;

      // Upsert main inspection record
      const inspectionResult = await sanityCheckInspectionRepository.upsertSanityCheckInspection(
        {
          ...payload,
          sanityCheckInspectionId: payload.sanityCheckInspectionId || null
        },
        correlationId,
        db
      );

      // Get inspection ID - use existing ID if updating, or new ID if creating
      const inspectionId = payload.sanityCheckInspectionId || inspectionResult?.id;

      if (!inspectionId) {
        throw new Error('Failed to get sanity check inspection ID after upsert');
      }

      // Process specification results
      await this.processSpecificationResults(
        {
          ...payload,
          sanityCheckInspectionId: inspectionId,
          specifications
        },
        correlationId,
        db
      );

      // Insert supporting file records if files were uploaded
      if (documentUpload.length > EMPTY_ARRAY_LENGTH) {
        await sanityCheckInspectionRepository.insertSanityCheckInspectionSupportingFiles(
          {
            sanityCheckInspectionId: inspectionId,
            documentUpload,
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            createdBy: payload.createdBy
          },
          correlationId,
          db
        );
      }

      // Fetch purchase order ID from part detail ID
      const purchaseOrderId =
        await sanityCheckInspectionRepository.findPurchaseOrderIdByPartDetailId(
          {
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            partDetailId: payload.partDetailId
          },
          correlationId,
          db
        );

      const menuId = await getMenuPermissionsStrict(correlationId, SANITY_CHECK_INSPECTION);
      await createWorkflowInstanceForContext({
        payload,
        menuId,
        contextType: CONTEXT_TYPES.SANITY_CHECK_INSPECTION,
        contextId: purchaseOrderId,
        uniqueId: payload.partDetailId,
        menuSlug: SANITY_CHECK_INSPECTION,
        correlationId,
        db,
        screenName: SANITY_CHECK_INSPECTION
      });
      // Clear any draft data for this context (create: null, update: sanityCheckInspectionId)
      const { menuSlug, contextType } = this.getDraftContextConstants();
      await this.clearDraftData(payload, correlationId, db, menuSlug, contextType, contextId);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return inspectionResult;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Private method to parse specifications JSON string
   * @description Parses specifications from JSON string to array
   * @private
   * @function parseSpecifications
   * @param {string|Array} specifications - Specifications as JSON string or array
   * @returns {Array} Parsed specifications array
   * @throws {Error} If parsing fails
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  parseSpecifications = specifications => {
    if (!specifications) {
      return [];
    }

    if (Array.isArray(specifications)) {
      return specifications;
    }

    if (typeof specifications === 'string') {
      try {
        const parsed = JSON.parse(specifications);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        const err = error;
        throw err;
      }
    }

    return [];
  };

  /**
   * Private method to handle file deletion
   * @description Deletes files from DMS service
   * @private
   * @function handleFileDeletion
   * @param {Object} payload - Request payload with deletion data
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  handleFileDeletion = async (payload, correlationId, db) => {
    let filesToDelete = [];

    if (typeof payload.documentsToDelete === 'string') {
      try {
        const parsed = JSON.parse(payload.documentsToDelete);
        filesToDelete = Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        const err = error;
        throw err;
      }
    } else if (Array.isArray(payload.documentsToDelete)) {
      filesToDelete = payload.documentsToDelete;
    }

    if (filesToDelete.length > EMPTY_ARRAY_LENGTH) {
      await deleteDocument({
        payload: {
          tenantKey: payload.tenantKey,
          orgId: payload.organizationId,
          authorization: payload.authorization,
          rbacToken: payload.rbacToken,
          roleId: payload.roleId,
          mediaIds: filesToDelete
        },
        moduleName: MODULE_NAME,
        correlationId
      });

      // Update supporting file records in database with parsed file IDs
      const updateResult =
        await sanityCheckInspectionRepository.updateSanityCheckInspectionSupportingFiles(
          {
            fileIds: filesToDelete,
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            modifiedBy: payload.modifiedBy
          },
          correlationId,
          db
        );

      if (!updateResult?.success) {
        throw new Error('Failed to update file records in database');
      }
    }
  };

  /**
   * Private method to handle metadata update
   * @description Updates file metadata in DMS service
   * @private
   * @function handleMetadataUpdate
   * @param {Object} payload - Request payload with update metadata
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  handleMetadataUpdate = async (payload, correlationId) => {
    let updateMetaData = {};

    if (typeof payload.updateMetaData === 'string') {
      try {
        updateMetaData = JSON.parse(payload.updateMetaData);
      } catch (error) {
        const err = error;
        throw err;
      }
    } else if (typeof payload.updateMetaData === 'object' && payload.updateMetaData !== null) {
      updateMetaData = payload.updateMetaData;
    }

    if (Object.keys(updateMetaData).length > 0) {
      await updateFileData({
        payload: {
          tenantKey: payload.tenantKey,
          orgId: payload.organizationId,
          authorization: payload.authorization,
          rbacToken: payload.rbacToken,
          roleId: payload.roleId,
          updateMetaData: JSON.stringify(updateMetaData)
        },
        moduleName: MODULE_NAME,
        correlationId
      });
    }
  };

  /**
   * Private method to handle file upload
   * @description Uploads files to DMS service with metadata
   * @private
   * @function handleFileUpload
   * @param {Object} payload - Request payload with files and metadata
   * @param {string} correlationId - Correlation ID for logs
   * @returns {Promise<Array>} Array of uploaded document objects
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  handleFileUpload = async (payload, correlationId) => {
    const documentUpload = await documentUploadHelper({
      payload: {
        tenantKey: payload.tenantKey,
        orgId: payload.organizationId,
        authorization: payload.authorization,
        rbacToken: payload.rbacToken,
        roleId: payload.roleId,
        files: payload.files,
        metaData: payload.createMetaData
      },
      moduleName: MODULE_NAME,
      correlationId
    });

    return documentUpload || [];
  };

  /**
   * Private method to process specification results
   * @description Handles insertion or update of specification results iteratively
   * Checks if spec result exists for inspection ID and specification_detail_id,
   * inserts if not exists, updates if exists
   * @private
   * @function processSpecificationResults
   * @param {Object} payload - Payload with specifications and inspection ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  processSpecificationResults = async (payload, correlationId, db) => {
    const { specifications, sanityCheckInspectionId } = payload;

    if (!specifications || specifications.length === EMPTY_ARRAY_LENGTH) {
      return;
    }
    // Check each specification to determine if it exists
    // Check if spec result exists for this inspection ID and specification_detail_id
    const existingSpecResult =
      await sanityCheckInspectionRepository.findSanityCheckInspectionSpecResult(
        {
          sanityCheckInspectionId,
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId
        },
        correlationId,
        db
      );

    if (!existingSpecResult) {
      await sanityCheckInspectionRepository.insertSanityCheckInspectionSpecResults(
        {
          sanityCheckInspectionId,
          specifications,
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          createdBy: payload.createdBy
        },
        correlationId,
        db
      );
    } else {
      await sanityCheckInspectionRepository.updateSanityCheckInspectionSpecResultsIterative(
        {
          specifications,
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          modifiedBy: payload.modifiedBy
        },
        correlationId,
        db
      );
    }
  };

  /**
   * Service method to delete sanity check inspection
   * @description Soft deletes sanity check inspection record
   * @function deleteSanityCheckInspection
   * @param {Object} payload - Transformed request payload
   * @param {number} payload.sanityCheckInspectionId - Sanity check inspection ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.modifiedBy - User ID deleting the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Deleted record
   * @throws {Error} If database operation fails
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  deleteSanityCheckInspection = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_SANITY_CHECK_INSPECTION,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: DELETE, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const result = await sanityCheckInspectionRepository.deleteSanityCheckInspection(
        payload,
        correlationId,
        db
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
  /**
   * Finds matching task for a part detail from workflow data
   * @private
   */
  findTaskStatusForPartDetail = (partDetailId, projectInstanceData) => {
    for (const projectInstance of projectInstanceData) {
      const taskGroups = projectInstance?.task_group_assignments;
      if (!Array.isArray(taskGroups)) continue;

      for (const taskGroup of taskGroups) {
        const tasks = taskGroup?.tasks;
        if (!Array.isArray(tasks)) continue;

        const matchingTask = this.findMatchingTask(tasks, partDetailId);
        if (matchingTask?.task_status_name) {
          return matchingTask.task_status_name;
        }
      }
    }
    return null;
  };

  /**
   * Finds task matching the part detail ID
   * @private
   */
  findMatchingTask = (tasks, partDetailId) => {
    return tasks.find(task => {
      const taskData = task?.task_data;
      if (!Array.isArray(taskData)) return false;

      return taskData.some(
        data =>
          data?.url_key === PURCHASE_ORDER_PART_DETAIL_ID &&
          parseInt(data?.url_value) === partDetailId
      );
    });
  };

  /**
   * Injects workflow status into part detail
   * @private
   */
  injectStatusIntoPartDetail = (partDetail, projectInstanceData) => {
    // Validate part detail ID before processing
    if (
      !partDetail?.purchase_order_part_detail_id ||
      typeof partDetail.purchase_order_part_detail_id !== 'number'
    ) {
      return partDetail;
    }

    const taskStatus = this.findTaskStatusForPartDetail(
      partDetail.purchase_order_part_detail_id,
      projectInstanceData
    );
    partDetail.sanity_inspection_status = taskStatus;
    return partDetail;
  };

  /**
   * Filters part details based on workflow status
   * @private
   * @param {Array} partDetails - Array of part details to filter
   * @param {string|Array} workFlowStatus - Single status or array of statuses
   * @returns {Array} Filtered part details
   */
  filterPartDetailsByStatus = (partDetails, workFlowStatus) => {
    if (!workFlowStatus || partDetails.length === ZERO) {
      return partDetails;
    }

    // Handle both single string and array of statuses
    const statusArray = Array.isArray(workFlowStatus)
      ? workFlowStatus.map(status => toSlug(status))
      : [toSlug(workFlowStatus)];

    return partDetails.filter(
      partDetail =>
        partDetail.sanity_inspection_status &&
        statusArray.includes(toSlug(partDetail.sanity_inspection_status))
    );
  };

  /**
   * Processes part details: injects status and filters if needed
   * @private
   */
  processPartDetails = (purchaseOrderItem, projectInstanceData, workFlowStatus) => {
    if (!purchaseOrderItem?.part_details?.length) {
      return purchaseOrderItem;
    }

    // Inject status into each part detail
    const partDetailsWithStatus = purchaseOrderItem.part_details.map(partDetail =>
      this.injectStatusIntoPartDetail(partDetail, projectInstanceData)
    );

    // Filter by workflow status if specified
    purchaseOrderItem.part_details = this.filterPartDetailsByStatus(
      partDetailsWithStatus,
      workFlowStatus
    );

    return purchaseOrderItem;
  };

  async filterDataFromWorkflowApproved(payload, actualResponse, prisma, correlationId) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FILTER_BY_WORKFLOW_STATUS,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      commonLoggerObj.message = START({
        action: FETCH,
        moduleName: FILTER_BY_WORKFLOW_STATUS,
        type: SERVICE
      });
      logger.info(createLogMessageObj(commonLoggerObj));

      let response = actualResponse;

      payload.contextType = CONTEXT_TYPES.SANITY_CHECK_INSPECTION;
      payload.contextId = payload.purchaseOrderId;
      payload.key = PURCHASE_ORDER_ID_KEY;

      const instances = await workflowActionRepository.fetchProjectInstanceRepository(
        payload,
        correlationId,
        prisma
      );

      if (instances.length === ZERO) {
        return actualResponse;
      }

      payload.projectInstanceId = instances[ZERO].projectInstanceId;

      const projectInstanceData = await workflowActionService.fetchWorkFlowIdByProjectInstanceId(
        payload,
        correlationId
      );

      if (projectInstanceData?.data?.length > ZERO && Array.isArray(response)) {
        response = response.map(purchaseOrderItem =>
          this.processPartDetails(
            purchaseOrderItem,
            projectInstanceData.data,
            payload.workFlowStatus
          )
        );
      }

      commonLoggerObj.message = END({
        process: FETCH,
        moduleName: FILTER_BY_WORKFLOW_STATUS,
        type: SERVICE
      });
      logger.info(createLogMessageObj(MODULE_NAME, commonLoggerObj));

      return response;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  }
  /**
   * @confidential
   * @description Validates if a string is valid JSON
   * @param {string} str - String to validate
   * @returns {boolean} True if valid JSON, false otherwise
   * @author Venkata Surya
   * @created 10-12-2025
   */
  isValidJson = str => {
    try {
      JSON.parse(str);
      return true;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
}

export default new (withDraftManagement(SanityCheckInspectionService))();
