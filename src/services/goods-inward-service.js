/**
 * File Name: goods-inward-service.js
 * Description: Service layer for Goods Inward module
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import goodsInwardConstants from '../constants/goods-inward-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import goodsInwardRepository from '../repositories/goods-inward-repository.js';
import GoodsInwardDecryptionHelper from '../helpers/goods-inward-encryption-decryption-helper.js';
import errorHelper from '../helpers/error-helpers.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
import numbers from '../constants/number-constants.js';
import endpoints from '../constants/api-path-constants.js';
import appConfig from '../config/app-config.js';
import methodConstants from '../constants/methods-constants.js';
import microServiceAPICall from '../helpers/external-api-helpers.js';
import { getMenuPermissionsStrict } from '../helpers/permissions-helper.js';

const { FIFTEEN_THOUSAND } = numbers;
const { ORG_RECORD_GENERATION } = endpoints;
const { POST } = methodConstants;
const recordGenerationUrl = `${appConfig.ORG_SERVICE_URL}${ORG_RECORD_GENERATION}`;

const {
  MODULE_NAME,
  SERVICE_NAMES: {
    FETCH_GOODS_INWARD_LIST,
    FETCH_GOODS_INWARD_LIST_BY_ID,
    UPSERT_GOODS_INWARD,
    GENERATE_GOODS_INWARD_RECORD,
    VALIDATE_STATUS_ID,
    VALIDATE_QUANTITY_RULES,
    RUN_UPSERT_TRANSACTION,
    CLEAR_DRAFT_DATA,
    GET_SANITY_IDS,
    COMPUTE_INCOMING_TOTALS,
    ENFORCE_QUANTITY_LIMITS,
    LOG_QUANTITY_CHECK
  },
  LOG_MESSAGES: { GOODS_INWARD_RECORD_GENERATION_SUCCESS },
  ERROR_MESSAGES
} = goodsInwardConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT }
  },
  INDEXES: { ZERO },
  RECCORD_GENERATION_WATER_MARK: { PUBLISHED }
} = commonConstants;

class GoodsInwardService {
  /**
   * Triggers org-service record generation for Goods Inward
   * @param {Object} payload - Request payload (must include auth headers fields for microservice call)
   * @param {Array<number>} contextIds - Array of goods_inward ids
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<void>}
   */
  generateGoodsInwardRecord = async (payload, contextIds, correlationId) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GENERATE_GOODS_INWARD_RECORD,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT_GOODS_INWARD, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const menuSlug = menuSlugConstants.MENU_SLUG.GOODS_INWARD;
      const menuId = await getMenuPermissionsStrict(correlationId, menuSlug);

      await microServiceAPICall(
        payload,
        {
          context_id: contextIds,
          context_type: menuSlug,
          menu_id: menuId,
          water_mark_text: PUBLISHED
        },
        recordGenerationUrl,
        POST,
        correlationId
      );

      logger.info(GOODS_INWARD_RECORD_GENERATION_SUCCESS);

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

  /**
   * Fetches the list of goods inward records from the repository
   * @description Decrypts vendor names from the database
   * @param {Object} payload - The payload containing filter criteria
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of goods inward records
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  fetchGoodsInwardList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_GOODS_INWARD_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      let goodsInwardResponse = await goodsInwardRepository.findGoodsInwardList(
        payload,
        correlationId,
        db
      );

      // Decrypt vendor names if records exist
      if (goodsInwardResponse.length > ZERO) {
        goodsInwardResponse = await GoodsInwardDecryptionHelper.decryptVendorName(
          goodsInwardResponse,
          payload,
          correlationId
        );
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return goodsInwardResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Validates that provided status_id exists in status lookup
   * @param {Object} payload - Transformed request payload
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  validateStatusId = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: VALIDATE_STATUS_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const statusRecord = await goodsInwardRepository.findStatusByRefId(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          statusId: payload.statusId
        },
        correlationId,
        db
      );
      if (!statusRecord) {
        throw errorHelper.setErrorObj(
          commonConstants.HTTP_STATUS.BAD_REQUEST,
          ERROR_MESSAGES.INVALID_STATUS_ID
        );
      }

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Builds unique sanity inspection IDs from details
   * @param {Array<Object>} details - Goods inward detail items
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<Array<number>>} Unique sanity inspection IDs
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  getSanityIds = async (details, correlationId) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GET_SANITY_IDS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const ids = Array.from(
        new Set(
          details.map(d => d?.sanityInspectionId).filter(id => id !== null && id !== undefined)
        )
      );

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      return ids;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Computes incoming received quantities aggregated by sanity inspection ID
   * @param {Array<Object>} details - Goods inward detail items
   * @param {string} correlationId - Correlation ID
   * @returns {Promise<Object>} Map of { [sanityId]: incomingTotal }
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  computeIncomingTotals = async (details, correlationId) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: COMPUTE_INCOMING_TOTALS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const incomingTotals = {};
      for (const d of details) {
        if (d?.sanityInspectionId === null || d?.sanityInspectionId === undefined) continue;
        const sid = d.sanityInspectionId;
        const qty = Number(d.receivedQuantity) || numbers.ZERO;
        incomingTotals[sid] = (incomingTotals[sid] || numbers.ZERO) + qty;
      }

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      return incomingTotals;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Logs a single sanity inspection quantity check (verbose)
   * @param {number} sid - Sanity inspection ID
   * @param {number} allowed - Allowed quantity for sanity id
   * @param {number} incoming - Incoming quantity for sanity id
   * @param {string} correlationId - Correlation ID
   * @returns {void}
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  logQuantityCheck = (sid, allowed, incoming, correlationId) => {
    const logObj = {
      uniqueId: correlationId,
      methodName: LOG_QUANTITY_CHECK,
      type: INFO,
      moduleName: MODULE_NAME,
      message: `quantity_check sid=${sid}, allowed=${allowed}, incoming=${incoming}`
    };
    logger.info(createLogMessageObj(logObj));
  };

  /**
   * Enforces incoming quantities against allowed per sanity inspection
   * @param {Object} payload - Transformed request payload
   * @param {Array<number>} sanityIds - Unique sanity inspection IDs
   * @param {Object} incomingTotals - Map of incoming totals by sanity ID
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  enforceQuantityLimits = async (payload, sanityIds, incomingTotals, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: ENFORCE_QUANTITY_LIMITS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      if (sanityIds.length > numbers.ZERO) {
        const inspections = await goodsInwardRepository.findAllowedQuantitiesBySanityIds(
          {
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            sanityInspectionIds: sanityIds
          },
          correlationId,
          db
        );

        // Transform inspections array to map: { [sanityInspectionId]: quantity }
        const allowedMap = {};
        (inspections || []).forEach(row => {
          allowedMap[row.id] = row?.eqms_purchase_order_part_detail?.quantity ?? numbers.ZERO;
        });

        for (const sid of sanityIds) {
          const allowed = Number(allowedMap[sid] || numbers.ZERO);
          const incoming = Number(incomingTotals[sid] || numbers.ZERO);
          // verbose log per sid
          this.logQuantityCheck(sid, allowed, incoming, correlationId);

          if (incoming <= numbers.ZERO) continue;
          if (allowed === numbers.ZERO) {
            throw errorHelper.setErrorObj(
              commonConstants.HTTP_STATUS.BAD_REQUEST,
              ERROR_MESSAGES.INVALID_SANITY_INSPECTION_OR_QUANTITY
            );
          }
          if (incoming > allowed) {
            throw errorHelper.setErrorObj(
              commonConstants.HTTP_STATUS.BAD_REQUEST,
              ERROR_MESSAGES.RECEIVED_QUANTITY_EXCEEDS_ALLOWED
            );
          }
        }
      }

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Validates quantity rules by orchestrating id extraction, totals and checks
   * @param {Object} payload - Transformed request payload
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  validateQuantityRules = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: VALIDATE_QUANTITY_RULES,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const details = Array.isArray(payload.goodsInwardDetails) ? payload.goodsInwardDetails : [];
      const sanityIds = await this.getSanityIds(details, correlationId);
      if (sanityIds.length > numbers.ZERO) {
        const incomingTotals = await this.computeIncomingTotals(details, correlationId);
        await this.enforceQuantityLimits(payload, sanityIds, incomingTotals, correlationId, db);
      }

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Runs repository upsert logic within a transaction boundary
   * @param {Object} payload - Transformed request payload
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Prisma client instance
   * @returns {Promise<Object>} Upserted header object (mapped)
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  runUpsertTransaction = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: RUN_UPSERT_TRANSACTION,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const goodsInwardResponse = await db.$transaction(
        async tx => {
          const upsertResponse = await goodsInwardRepository.upsertGoodsInward(
            payload,
            correlationId,
            tx
          );
          if (upsertResponse.detailsToUpdate && upsertResponse.detailsToUpdate.length > numbers.ZERO) {
            for (const detailUpdate of upsertResponse.detailsToUpdate) {
              await goodsInwardRepository.updateSingleGoodsInwardDetail(
                detailUpdate,
                upsertResponse.payload,
                upsertResponse.currentDateTime,
                correlationId,
                tx
              );
            }
          }
          return upsertResponse;
        },
        { timeout: FIFTEEN_THOUSAND }
      );

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      return goodsInwardResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Clears drafts for this context after a successful upsert
   * @param {Object} payload - Transformed request payload
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Prisma client instance
   * @param {number|null} contextId - Header id for update; null for create
   * @returns {Promise<void>}
   * @author Jaswanth Kumar
   * @created 18-11-2025
   * @classification Confidential
   */
  clearDraftDataAfter = async (payload, correlationId, db, contextId) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: CLEAR_DRAFT_DATA,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
    try {
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      await this.clearDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.GOODS_INWARD,
        menuSlugConstants.CONTEXT_TYPES.GOODS_INWARD,
        contextId
      );

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  /**
   * Fetches a specific goods inward record by ID
   * @description Retrieves complete goods inward details with decrypted vendor information
   * @param {Object} payload - The payload containing goods inward ID
   * @param {number} payload.goodsInwardId - The goods inward ID
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Goods inward record with details
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  fetchGoodsInwardListById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_GOODS_INWARD_LIST_BY_ID,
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
        menuSlugConstants.MENU_SLUG.GOODS_INWARD,
        menuSlugConstants.CONTEXT_TYPES.GOODS_INWARD,
        payload?.goodsInwardId
      );

      if (draftData) {
        commonLoggerObj.message = END({ process: FETCH, module: MODULE_NAME, type: SERVICE });
        logger.info(createLogMessageObj(commonLoggerObj));
        return draftData;
      }

      let goodsInwardResponse = await goodsInwardRepository.findGoodsInwardListById(
        payload,
        correlationId,
        db
      );

      // Ensure vendor_name is present then decrypt it (service-owned concern)
      if (Array.isArray(goodsInwardResponse) && goodsInwardResponse.length > numbers.ZERO) {
        // Decrypt vendor_name (DTO provides encrypted vendor_name)
        goodsInwardResponse = await GoodsInwardDecryptionHelper.decryptVendorName(
          goodsInwardResponse,
          payload,
          correlationId
        );
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return goodsInwardResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Soft delete a goods inward record (set status to INACTIVE)
   * Description: Sets fk_eqms_status_lk_id to 2 for the provided id.
   * Payload:
   *  - tenantKey: number
   *  - organizationId: number
   *  - goodsInwardId: number
   *  - user_id: number
   * Author: Jaswanth Kumar
   * Created Date: 2025-11-12
   * @param {Object} payload - Transformed payload
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Prisma client instance
   */
  deleteGoodsInward = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: goodsInwardConstants.SERVICE_NAMES.DELETE_GOODS_INWARD,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: commonConstants.SUB_MODULE.COMMON_PROCESS.DELETE,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Ensure record exists
      const exists = await goodsInwardRepository.findGoodsInwardById(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          goodsInwardId: payload.goods_inward_id || payload.goodsInwardId
        },
        correlationId,
        db
      );
      if (!exists) {
        throw errorHelper.setErrorObj(
          commonConstants.HTTP_STATUS.NOT_FOUND,
          goodsInwardConstants.ERROR_MESSAGES.GOODS_INWARD_NOT_FOUND
        );
      }

      await goodsInwardRepository.deleteGoodsInward(
        {
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          goodsInwardId: payload.goods_inward_id || payload.goodsInwardId,
          updatedBy: payload.user_id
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

  /**
   * Upsert a goods inward record
   * @description Creates or updates goods inward record and updates inventory stock
   * @param {Object} payload - The payload containing goods inward data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} The upserted goods inward record
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  upsertGoodsInward = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_GOODS_INWARD,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: UPSERT,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      // Extract contextId from payload (null for create, goodsInwardId for update)
      const contextId = payload.goodsInwardId ?? null;
      // Step 1: validate status_id
      await this.validateStatusId(payload, correlationId, db);

      // Step 2: validate quantity rules
      await this.validateQuantityRules(payload, correlationId, db);

      // Step 3: run upsert transaction
      const goodsInwardResponse = await this.runUpsertTransaction(payload, correlationId, db);

      // Step 4: clear drafts using contextId (null for create, goodsInwardId for update)
      await this.clearDraftDataAfter(payload, correlationId, db, contextId);

      // Extract formatted goods_inward_id array from repository response
      const goodsInwardIdArray = goodsInwardResponse?.goodsInwardIdArray ?? [];

      await this.generateGoodsInwardRecord(payload, goodsInwardIdArray, correlationId);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return goodsInwardIdArray;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
}

export default new (withDraftManagement(GoodsInwardService))();
