/**
 * File Name: goods-inward-repository.js
 * Description: Repository layer for Goods Inward module
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

import baseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import goodsInwardConstants from '../constants/goods-inward-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { GoodsInwardResponseDTO } from '../DTOs/goods-inward-dto.js';
import commonConstants from '../constants/common-constants.js';
import numbers from '../constants/number-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_GOODS_INWARD_LIST,
    FIND_GOODS_INWARD_LIST_BY_ID,
    UPSERT_GOODS_INWARD,
    FIND_PURCHASE_ORDER_BY_ID,
    UPDATE_INVENTORY_STOCK,
    FIND_GOODS_INWARD_BY_ID,
    DELETE_GOODS_INWARD,
    FIND_ALLOWED_QUANTITIES_BY_SANITY_IDS,
    SUM_EXISTING_RECEIVED_BY_SANITY_IDS
  },
  MODELS: {
    GOODS_INWARD_MODEL,
    GOODS_INWARD_DETAILS_MODEL,
    PURCHASE_MODEL,
    INVENTORY_STOCK_MODEL,
    STATUS_LK_MODEL,
    SANITY_CHECK_INSPECTION_MODEL
  }
} = goodsInwardConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPDATE, UPSERT }
  },
  INDEXES: { ZERO },
  MODULE_TYPE: { REPO },
  DB_CONSTANT: { BASE_VERSION },
  STATUS_VALUE: { ACTIVE },
  STATUS_SLUG: { INACTIVE_SLUG },
  ORDER: { DESC }
} = commonConstants;

const { TWO } = numbers;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class GoodsInwardRepository extends baseRepository {
  /**
   * Fetches a list of goods inward records based on the provided filters
   * @description Retrieves goods inward data with vendor and purchase order information
   * @param {Object} payload - The payload containing filter criteria
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of goods inward records
   * @author Venkata Surya
   * @created 29-10-2025
   * @classification Confidential
   */
  findGoodsInwardList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_GOODS_INWARD_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Build where condition
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      // Add status filter if provided (status_id from query)
      if (payload.statusId !== null && payload.statusId !== undefined) {
        whereCondition.fk_eqms_status_lk_id = payload.statusId;
      }

      // Build joins for related data
      const joins = {
        select: {
          id: true,
          fk_eqms_status_lk_id: true,
          received_date: true,
          eqms_status_lk: {
            select: {
              ref_id: true,
              status_name: true
            }
          },
          eqms_purchase_order: {
            select: {
              id: true,
              po_number: true,
              po_date: true,
              eqms_vendors: {
                select: {
                  id: true,
                  encrypted_vendor_name: true
                }
              }
            }
          }
        }
      };

      // Use goods inward table for fetching goods inward data
      const goodsInwardList = await this.fetchAllRecord({
        prisma: db,
        model: GOODS_INWARD_MODEL,
        orderBy: [{ id: DESC }],
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      // Transform response using DTO
      const response = GoodsInwardResponseDTO.getGoodsInwardListResponseDTO(goodsInwardList);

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
   * Fetch allowed PO quantities for sanity inspection ids
   * Returns array of inspection records with purchase order part detail
   */
  findAllowedQuantitiesBySanityIds = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_ALLOWED_QUANTITIES_BY_SANITY_IDS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        id: { in: payload.sanityInspectionIds }
      };

      const joins = {
        select: {
          id: true,
          eqms_purchase_order_part_detail: {
            select: { id: true, quantity: true }
          }
        }
      };

      const inspections = await this.fetchAllRecord({
        prisma: db,
        model: SANITY_CHECK_INSPECTION_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      return inspections;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Sum existing received quantities for sanity inspection ids
   * Optionally exclude rows of a given goodsInwardId
   * Returns map: { [sanityInspectionId]: totalReceived }
   */
  sumExistingReceivedBySanityIds = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: SUM_EXISTING_RECEIVED_BY_SANITY_IDS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_sanity_check_inspection_id: { in: payload.sanityInspectionIds }
      };

      const rows = await this.fetchAllRecord({
        prisma: db,
        model: GOODS_INWARD_DETAILS_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      const totals = {};
      (rows || []).forEach(r => {
        if (
          payload.excludeGoodsInwardId &&
          r.fk_eqms_goods_inward_id === payload.excludeGoodsInwardId
        ) {
          return;
        }
        const sid = r.fk_eqms_sanity_check_inspection_id;
        const qty = Number(r.received_quantity) || numbers.ZERO;
        totals[sid] = (totals[sid] || numbers.ZERO) + qty;
      });

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      return totals;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
  /**
   * Fetches a specific goods inward record by ID
   * @description Retrieves complete goods inward details with vendor and purchase order information
   * @param {Object} payload - The payload containing goods inward ID
   * @param {number} payload.goodsInwardId - The goods inward ID
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Goods inward record with details
   * @author Venkata Surya
   * @created 29-10-2025
   * @classification Confidential
   */
  findGoodsInwardListById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_GOODS_INWARD_LIST_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Build where condition
      const whereCondition = {
        id: payload.goodsInwardId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      // First, fetch the goods inward record to get the purchase_order_id
      const goodsInwardRecord = await this.fetchRecord({
        prisma: db,
        model: GOODS_INWARD_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      if (goodsInwardRecord) {
        const purchaseOrderId = goodsInwardRecord.fk_eqms_purchase_order_id;

        // Build joins for related data
        // Filter sanity check inspections to only include those whose purchase_order_part_detail
        // belongs to the same purchase order as the goods inward record
        const joins = {
          select: {
            id: true,
            received_date: true,
            fk_eqms_status_lk_id: true,
            eqms_status_lk: {
              select: {
                ref_id: true,
                status_name: true
              }
            },
            eqms_purchase_order: {
              select: {
                id: true,
                po_number: true,
                po_date: true,
                eqms_vendors: {
                  select: {
                    id: true,
                    encrypted_vendor_name: true,
                    fk_eqms_vendor_type_lk_id: true,
                    eqms_vendor_type_lk: {
                      select: {
                        id: true,
                        ref_id: true,
                        vendor_type: true
                      }
                    }
                  }
                }
              }
            },
            eqms_goods_inward_detail: {
              select: {
                id: true,
                received_quantity: true,
                status: true,
                fk_eqms_sanity_check_inspection_id: true,
                eqms_sanity_check_inspection: {
                  where: {
                  // Filter to only include sanity check inspections whose
                  // purchase_order_part_detail belongs to the same purchase order
                  // as the goods inward record
                    eqms_purchase_order_part_detail: {
                      fk_eqms_purchase_order_id: purchaseOrderId
                    }
                  },
                  select: {
                    id: true,
                    supply_reference_number: true,
                    eqms_purchase_order_part_detail: {
                      select: {
                        id: true,
                        quantity: true,
                        eqms_part_lk: {
                          select: {
                            ref_id: true,
                            part_number: true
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

        // Fetch the record from goods inward table
        const goodsInwardList = await this.fetchAllRecord({
          prisma: db,
          model: GOODS_INWARD_MODEL,
          data: whereCondition,
          joins,
          correlationId,
          moduleName: MODULE_NAME
        });
        // Transform response using DTO
        const response = GoodsInwardResponseDTO.getGoodsInwardByIdResponseDTO(goodsInwardList);

        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);
        return response;
      } else {
        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);
        return [];
      }
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Function Name: upsertGoodsInwardDetails
   * Params: payload, goodsInwardId, correlationId, db
   * Description: This method handles goods inward details for goods inward.
   * @param {Object} payload - Transformed request payload
   * @param {number} goodsInwardId - Goods inward ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 29-10-2025
   * @classification Confidential
   */
  upsertGoodsInwardDetails = async (payload, goodsInwardId, correlationId, db) => {
    const currentDateTime = new Date();

    if (payload.goodsInwardDetails && payload.goodsInwardDetails.length > numbers.ZERO) {
      // First, fetch existing details records
      const existingDetails = await this.fetchAllRecord({
        prisma: db,
        model: GOODS_INWARD_DETAILS_MODEL,
        data: {
          fk_eqms_goods_inward_id: goodsInwardId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      // Return detailsToUpdate so service layer can loop and call updateSingleGoodsInwardDetail
      const detailsToUpdate = await this._processDetailUpdates(
        payload,
        goodsInwardId,
        existingDetails,
        currentDateTime,
        correlationId,
        db
      );

      return { detailsToUpdate, currentDateTime };
    }

    return { detailsToUpdate: [], currentDateTime };
  };

  /**
   * Helper method to process detail updates and creates
   * @param {Object} payload - Request payload
   * @param {number} goodsInwardId - Goods inward ID
   * @param {Array} existingDetails - Existing details from DB
   * @param {Date} currentDateTime - Current timestamp
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Database connection
   * @returns {Promise<void>}
   */
  _processDetailUpdates = async (
    payload,
    goodsInwardId,
    existingDetails,
    currentDateTime,
    correlationId,
    db
  ) => {
    // Create a map of existing details for quick lookup
    const existingDetailsMap = this._createDetailMap(existingDetails);
    const { detailsToCreate, detailsToUpdate } = this._categorizeDetails(
      payload.goodsInwardDetails,
      existingDetailsMap,
      payload,
      goodsInwardId,
      currentDateTime
    );

    // Create new details
    if (detailsToCreate.length > numbers.ZERO) {
      await this.createRecord({
        prisma: db,
        model: GOODS_INWARD_DETAILS_MODEL,
        data: detailsToCreate,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });
    }

    // Return detailsToUpdate so service layer can loop and call updateSingleGoodsInwardDetail
    return detailsToUpdate;
  };

  /**
   * Finds a goods inward header by ID (minimal fields) to check existence
   */
  findGoodsInwardById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_GOODS_INWARD_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        id: payload.goodsInwardId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const record = await this.fetchRecord({
        prisma: db,
        model: GOODS_INWARD_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return record;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Soft deletes goods inward (set status to INACTIVE)
   */
  deleteGoodsInward = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_GOODS_INWARD,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const date = new Date();

      const condition = {
        id: payload.goodsInwardId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const inactiveStatus = await this.fetchIdUsingSlug({
        prisma: db,
        model: STATUS_LK_MODEL,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          slug: INACTIVE_SLUG
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      const updateData = {
        fk_eqms_status_lk_id: inactiveStatus?.ref_id,
        modified_by: payload.updatedBy,
        modified_date: date
      };

      await this.updateRecord({
        prisma: db,
        model: GOODS_INWARD_MODEL,
        data: updateData,
        condition,
        modifiedBy: payload.updatedBy,
        modifiedDate: date,
        correlationId,
        moduleName: MODULE_NAME,
        useTransaction: false
      });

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
   * Helper method to create detail map for quick lookup
   * @param {Array} existingDetails - Existing details
   * @returns {Map} Detail map
   */
  _createDetailMap = existingDetails => {
    const existingDetailsMap = new Map();
    existingDetails.forEach(detail => {
      existingDetailsMap.set(detail.id, detail);
    });
    return existingDetailsMap;
  };

  /**
   * Helper method to categorize details as create or update
   * @param {Array} goodsInwardDetails - Details from payload
   * @param {Map} existingDetailsMap - Map of existing details
   * @param {Object} payload - Request payload
   * @param {number} goodsInwardId - Goods inward ID
   * @param {Date} currentDateTime - Current timestamp
   * @returns {Object} Categorized details
   */
  _categorizeDetails = (
    goodsInwardDetails,
    existingDetailsMap,
    payload,
    goodsInwardId,
    currentDateTime
  ) => {
    const detailsToCreate = [];
    const detailsToUpdate = [];

    for (const detail of goodsInwardDetails) {
      if (detail.goodsInwardDetailsId) {
        // Update existing detail
        detailsToUpdate.push({
          id: detail.goodsInwardDetailsId,
          data: {
            fk_eqms_sanity_check_inspection_id: detail.sanityInspectionId,
            received_quantity: detail.receivedQuantity,
            status: ACTIVE,
            modified_by: payload.updatedBy || payload.createdBy,
            modified_date: currentDateTime
          }
        });
      } else {
        // Create new detail
        detailsToCreate.push({
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_goods_inward_id: goodsInwardId,
          fk_eqms_sanity_check_inspection_id: detail.sanityInspectionId,
          received_quantity: detail.receivedQuantity,
          status: ACTIVE,
          created_by: payload.createdBy || payload.updatedBy,
          created_date: currentDateTime
        });
      }
    }

    return { detailsToCreate, detailsToUpdate };
  };

  /**
   * Updates a single goods inward detail record
   * @param {Object} detailUpdate - Single detail to update
   * @param {number} detailUpdate.id - Detail ID
   * @param {Object} detailUpdate.data - Data to update
   * @param {Object} payload - Request payload
   * @param {Date} currentDateTime - Current timestamp
   * @param {string} correlationId - Correlation ID
   * @param {Object} db - Database connection
   * @returns {Promise<void>}
   */
  updateSingleGoodsInwardDetail = async (
    detailUpdate,
    payload,
    currentDateTime,
    correlationId,
    db
  ) => {
    await this.updateRecord({
      prisma: db,
      model: GOODS_INWARD_DETAILS_MODEL,
      data: detailUpdate.data,
      condition: {
        id: detailUpdate.id,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      },
      modifiedBy: payload.updatedBy || payload.createdBy,
      modifiedDate: currentDateTime,
      correlationId,
      moduleName: MODULE_NAME,
      useTransaction: false
    });
  };

  /**
   * Updates inventory stock for a single part
   * @description Calculates and updates inventory stock for a single part
   * @param {Object} payload - The payload containing inventory update data
   * @param {number} payload.partId - The part ID (fk_eqms_part_lk_id)
   * @param {number} payload.receivedQuantity - The received quantity to add to stock
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} payload.createdBy - The creator user ID
   * @param {string} payload.updatedBy - The updater user ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 29-10-2025
   * @updated 2025-11-13
   * @classification Confidential
   */
  updateInventoryStock = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_INVENTORY_STOCK,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);

    const { partId, receivedQuantity, tenantKey, organizationId, createdBy, updatedBy } = payload;

    const inventoryWhereCondition = {
      eqms_tenant_key: tenantKey,
      fk_eqms_organization_id: organizationId,
      fk_eqms_part_lk_id: partId,
      status: ACTIVE
    };

    const existingInventory = await this.fetchRecord({
      prisma: db,
      model: INVENTORY_STOCK_MODEL,
      data: inventoryWhereCondition,
      correlationId,
      moduleName: MODULE_NAME
    });

    const currentStock = existingInventory
      ? existingInventory.stock_available || numbers.ZERO
      : numbers.ZERO;
    const availableQuantity = Number(currentStock) + Number(receivedQuantity);

    if (existingInventory) {
      await this.updateRecord({
        prisma: db,
        model: INVENTORY_STOCK_MODEL,
        data: {
          stock_available: availableQuantity,
          modified_by: updatedBy || createdBy,
          modified_date: new Date()
        },
        condition: {
          id: existingInventory.id,
          eqms_tenant_key: tenantKey,
          fk_eqms_organization_id: organizationId
        },
        modifiedBy: updatedBy || createdBy,
        modifiedDate: new Date(),
        correlationId,
        moduleName: MODULE_NAME,
        useTransaction: false
      });
    } else {
      await this.createRecord({
        prisma: db,
        model: INVENTORY_STOCK_MODEL,
        data: [
          {
            eqms_tenant_key: tenantKey,
            fk_eqms_organization_id: organizationId,
            fk_eqms_part_lk_id: partId,
            stock_available: availableQuantity,
            created_by: createdBy,
            created_date: new Date(),
            status: ACTIVE
          }
        ],
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });
    }

    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
  };

  /**
   * Upserts a goods inward record and updates inventory stock
   * @description Creates or updates goods inward record with details and updates inventory stock
   * @param {Object} payload - The payload containing goods inward data
   * @param {number} [payload.goodsInwardId] - Optional goods inward ID for update
   * @param {number} payload.vendorId - The vendor ID
   * @param {number} payload.purchaseId - The purchase ID
   * @param {string} payload.receivedDate - The received date
   * @param {number} payload.status - The status (1 or 2)
   * @param {Array} payload.goodsInwardDetails - Array of goods inward details
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} payload.createdBy - The creator user ID
   * @param {string} payload.updatedBy - The updater user ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} The upserted goods inward record
   * @author Venkata Surya
   * @created 29-10-2025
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
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();

      // First, fetch existing goods inward record without status filter
      let existingGoodsInward = null;
      if (payload.goodsInwardId) {
        existingGoodsInward = await this.fetchRecord({
          prisma: db,
          model: GOODS_INWARD_MODEL,
          data: {
            eqms_tenant_key: payload.tenantKey,
            fk_eqms_organization_id: payload.organizationId,
            id: payload.goodsInwardId
          },
          correlationId,
          moduleName: MODULE_NAME
        });
      }

      let goodsInwardResult;
      let allDetailsToUpdate = [];
      let detailDateTime;

      if (existingGoodsInward) {
        // Update existing goods inward
        const whereCondition = {
          id: payload.goodsInwardId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        };

        const updateData = {
          fk_eqms_purchase_order_id: payload.purchaseOrderId,
          received_date: new Date(payload.receivedDate),
          fk_eqms_status_lk_id: payload.statusId,
          modified_by: payload.updatedBy,
          modified_date: currentDateTime
        };

        goodsInwardResult = await this.updateRecord({
          prisma: db,
          model: GOODS_INWARD_MODEL,
          data: updateData,
          condition: whereCondition,
          modifiedBy: payload.updatedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME,
          useTransaction: false
        });

        // Update goods inward details
        const detailsResult = await this.upsertGoodsInwardDetails(
          payload,
          goodsInwardResult[ZERO].id,
          correlationId,
          db
        );
        allDetailsToUpdate = detailsResult.detailsToUpdate || [];
        detailDateTime = detailsResult.currentDateTime || currentDateTime;

        // Update inventory stock - TBD
      } else {
        // Create new goods inward
        const goodsInwardData = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_purchase_order_id: payload.purchaseOrderId,
          received_date: new Date(payload.receivedDate),
          fk_eqms_status_lk_id: payload.statusId,
          created_by: payload.createdBy,
          created_date: currentDateTime
        };

        const createResult = await this.createRecord({
          prisma: db,
          model: GOODS_INWARD_MODEL,
          data: [goodsInwardData],
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });

        goodsInwardResult = createResult[ZERO];

        // Create goods inward details
        const detailsResult = await this.upsertGoodsInwardDetails(
          payload,
          goodsInwardResult.id,
          correlationId,
          db
        );
        allDetailsToUpdate = detailsResult.detailsToUpdate || [];
        detailDateTime = detailsResult.currentDateTime || currentDateTime;

        // Update inventory stock - TBD
      }

      // Normalize goodsInwardResult - for update it's an array, for create it's an object
      const goodsInwardRecord = Array.isArray(goodsInwardResult)
        ? goodsInwardResult[ZERO]
        : goodsInwardResult;

      // Extract goods_inward_id - for updates use payload.goodsInwardId, for creates use record.id
      const goodsInwardId = payload.goodsInwardId ?? goodsInwardRecord?.id ?? null;

      // Format goods_inward_id as array using DTO
      const goodsInwardIdArray = GoodsInwardResponseDTO.getGoodsInwardIdArrayDTO(goodsInwardId);

      const responseObj = GoodsInwardResponseDTO.getGoodsInwardUpsertResponseDTO(goodsInwardRecord);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return {
        response: responseObj,
        goodsInwardIdArray,
        detailsToUpdate: allDetailsToUpdate,
        currentDateTime: detailDateTime,
        payload
      };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Fetches purchase order by purchase order ID
   * @description Retrieves purchase order record by ID
   * @param {Object} payload - The payload containing purchase order ID
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.purchaseId - The purchase order ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object|null>} Purchase order record or null
   * @author Venkata Surya
   * @created 29-10-2025
   * @classification Confidential
   */
  findPurchaseOrderById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_PURCHASE_ORDER_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const purchaseWhereCondition = {
        id: payload.purchaseId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_status_lk_id: numbers.ONE
      };

      const purchaseOrder = await this.fetchRecord({
        prisma: db,
        model: PURCHASE_MODEL,
        data: purchaseWhereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return purchaseOrder;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * Fetch a status_lk record by ref_id
   * @param {{tenantKey:number, organizationId:number, statusId:number}} payload
   * @description Fetches a status_lk record by ref_id
   * @returns {Promise<Object|null>}
   * @author Jaswanth Kumar
   * @created 14-11-2025
   * @classification Confidential
   */
  findStatusByRefId = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: goodsInwardConstants.REPO_NAMES.FIND_STATUS_BY_REF_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        ref_id: payload.statusId
      };

      const record = await this.fetchRecord({
        prisma: db,
        model: STATUS_LK_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return record;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
}

export default new GoodsInwardRepository();
