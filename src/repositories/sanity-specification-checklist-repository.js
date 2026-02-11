/**
 * File Name: sanity-specification-checklist-repository.js
 * Description: Repository layer for Sanity Specification Checklist module
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import sanitySpecChecklistConstants from '../constants/sanity-specification-checklist-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import baseRepository from './base-repository.js';
import { SanitySpecChecklistResponseDTO } from '../DTOs/sanity-specification-checklist-dto.js';
import numbers from '../constants/number-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_SANITY_SPEC_CHECKLIST_LIST,
    FIND_SANITY_SPEC_CHECKLIST_BY_ID,
    FIND_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
    FIND_OR_CREATE_CHECKLIST,
    INSERT_SANITY_SPEC_CHECKLIST_GROUP,
    FIND_SANITY_SPEC_CHECKLIST_GROUP,
    FIND_SANITY_SPEC_CHECKLIST_GROUPS_BY_NAMES,
    INSERT_SANITY_SPEC_CHECKLIST_GROUPS_BATCH,
    UPDATE_SANITY_SPEC_CHECKLIST_GROUPS_ITERATIVE,
    INSERT_SANITY_SPEC_CHECKLIST_APPLICABLE_GROUPS_BATCH,
    UPDATE_SANITY_SPEC_CHECKLIST_APPLICABLE_GROUPS_ITERATIVE,
    INSERT_SANITY_SPEC_CHECKLIST_DETAILS_BATCH,
    UPDATE_SANITY_SPEC_CHECKLIST_DETAILS_ITERATIVE,
    UPDATE_SANITY_SPEC_CHECKLIST_DETAIL,
    INSERT_SANITY_SPEC_CHECKLIST_DETAIL,
    DELETE_SANITY_SPEC_CHECKLIST
  },
  MODELS: {
    SANITY_SPEC_CHECKLIST_MODEL,
    SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
    SANITY_SPEC_CHECKLIST_DETAIL_MODEL,
    SANITY_SPEC_CHECKLIST_APPLICABLE_GROUP_MODEL,
    SAMPLE_ORDER_MODEL,
    STATUS_MODEL
  },
  GROUP_TYPES: { USER_DEFINED }
} = sanitySpecChecklistConstants;

const {
  MODULE_TYPE: { REPO },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE, UPSERT, DELETE }
  },
  STATUS_VALUE: { ACTIVE, INACTIVE },
  DB_CONSTANTS: { BASE_VERSION, INACTIVE_RECORD },
  INDEXES: { ZERO },
  STATUS_SLUG: { ACTIVE_SLUG, INACTIVE_SLUG },
  ORDER: { ASC, DESC }
} = commonConstants;

const { TWO } = numbers;
const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * @description Repository class for Sanity Specification Checklist data access
 * @class
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
class SanitySpecChecklistRepository extends baseRepository {
  /**
   * @description Fetches sanity specification checklists with optional
   * purchase order ID filter (flat map response)
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.purchaseOrderId] - Optional purchase order ID filter
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of flat map checklist records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  findSanitySpecChecklistList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_SANITY_SPEC_CHECKLIST_LIST,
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
        fk_eqms_organization_id: payload.organizationId
      };

      if (payload.purchaseOrderId !== undefined && payload.purchaseOrderId !== null) {
        whereCondition.fk_eqms_purchase_order_id = parseInt(payload.purchaseOrderId);
      }

      const joins = {
        select: {
          id: true,
          fk_eqms_purchase_order_id: true,
          fk_eqms_status_lk_id: true,
          created_date: true,
          modified_date: true,
          eqms_purchase_order: {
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
                      ref_id: true,
                      id: true,
                      vendor_type: true
                    }
                  }
                }
              }
            }
          }
        }
      };
      const orderBy = {
        id: DESC
      };
      const checklistList = await this.fetchAllRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_MODEL,
        data: whereCondition,
        joins,
        orderBy,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response =
        SanitySpecChecklistResponseDTO.getSanitySpecChecklistListResponseDTO(checklistList);
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Fetches sanity specification checklist by ID with flat map response
   * @param {Object} payload - The payload containing ID criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.sanitySpecChecklistId - The sanity spec checklist ID
   * @param {number} [payload.purchaseOrderId] - Optional purchase order ID filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of flat map checklist records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  findSanitySpecChecklistById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_SANITY_SPEC_CHECKLIST_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Start from Sample Orders and join into Sanity Spec Checklist and its applicable groups + details
      const poWhereCondition = {
        id: payload.purchaseOrderId ? parseInt(payload.purchaseOrderId) : undefined,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const sanityJoins = {
        select: {
          id: true,
          po_number: true,
          po_date: true,
          eqms_vendors: {
            select: {
              id: true,
              encrypted_vendor_name: true,
              eqms_vendor_type_lk: { select: { ref_id: true, vendor_type: true } }
            }
          },
          eqms_sanity_spec_checklist: {
            select: {
              id: true,
              fk_eqms_purchase_order_id: true,
              fk_eqms_status_lk_id: true,
              eqms_sanity_spec_checklist_applicable_group: {
                where: {
                  status: ACTIVE
                },
                orderBy: {
                  display_order: ASC
                },
                select: {
                  id: true,
                  display_order: true,
                  eqms_sanity_spec_checklist_group_lk: {
                    select: {
                      id: true,
                      ref_id: true,
                      group_name: true,
                      status: true
                    }
                  },
                  eqms_sanity_spec_checklist_detail: {
                    orderBy: {
                      display_order: ASC
                    },
                    select: {
                      id: true,
                      specification: true,
                      display_order: true,
                      fk_eqms_status_lk_id: true,
                      eqms_status_lk: {
                        select: {
                          ref_id: true,
                          status_name: true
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

      const poList = await this.fetchAllRecord({
        prisma: db,
        model: SAMPLE_ORDER_MODEL,
        data: poWhereCondition,
        joins: sanityJoins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response =
        SanitySpecChecklistResponseDTO.getSanitySpecChecklistByIdFromPoResponseDTO(poList);
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Finds or creates a sanity specification checklist by purchase order ID
   * @param {Object} payload - The payload containing purchase order ID
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.purchaseOrderId - The purchase order ID
   * @param {number} payload.createdBy - User creating the record
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Object containing the checklist ID and
   * operation type (insert or update)
   * @returns {number} returns.id - The checklist ID
   * @returns {string} returns.operation - The operation type ('insert' or 'update')
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  findOrCreateChecklist = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_OR_CREATE_CHECKLIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // First try to find existing checklist
      const whereCondition = {
        fk_eqms_purchase_order_id: payload.purchaseOrderId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const existingChecklist = await this.fetchRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      // Create new checklist
      const currentDateTime = new Date();
      const createData = [
        {
          fk_eqms_purchase_order_id: payload.purchaseOrderId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_status_lk_id: payload.statusId,
          created_date: currentDateTime,
          created_by: payload.createdBy
        }
      ];

      if (existingChecklist) {
        await this.updateRecord({
          prisma: db,
          model: SANITY_SPEC_CHECKLIST_MODEL,
          data: createData[ZERO],
          condition: whereCondition,
          modifiedBy: payload.modifiedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME
        });
        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);
        return { id: existingChecklist.id, operation: UPDATE };
      }

      const result = await this.createRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_MODEL,
        data: createData,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return { id: result[ZERO].id, operation: INSERT };
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Soft delete sanity spec checklist (updates status only in main table)
   * @param {Object} payload
   * @param {number} payload.tenantKey
   * @param {number} payload.organizationId
   * @param {number} payload.sanitySpecChecklistId
   * @param {number} payload.modifiedBy
   * @param {string} correlationId
   * @param {import('@prisma/client').PrismaClient} db
   * @returns {Promise<Array>} Updated record
   */
  deleteSanitySpecChecklist = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_SANITY_SPEC_CHECKLIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: DELETE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const statusWhereCondition = {
        slug: INACTIVE_SLUG,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const inActiveStatusId = await this.fetchIdUsingSlug({
        prisma: db,
        model: STATUS_MODEL,
        condition: statusWhereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      const currentDateTime = new Date();
      const whereCondition = {
        id: payload.sanitySpecChecklistId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const updateData = {
        fk_eqms_status_lk_id: inActiveStatusId?.ref_id,
        modified_date: currentDateTime,
        modified_by: payload.modifiedBy
      };

      const result = await this.updateRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_MODEL,
        data: updateData,
        condition: whereCondition,
        modifiedBy: payload.modifiedBy,
        modifiedDate: currentDateTime,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Finds a sanity specification checklist group by name
   * @param {Object} payload - The payload containing group name
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} payload.groupName - The group name
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object|null>} The group record or null
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  findSanitySpecChecklistGroup = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_SANITY_SPEC_CHECKLIST_GROUP,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        group_name: payload.groupName,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        status: ACTIVE
      };

      const group = await this.fetchRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return group;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Inserts a new sanity specification checklist group
   * @param {Object} payload - The payload containing group data
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} payload.groupName - The group name
   * @param {number} payload.refId - The reference ID
   * @param {number} payload.createdBy - User creating the record
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<number>} The created group ID
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  insertSanitySpecChecklistGroup = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_SANITY_SPEC_CHECKLIST_GROUP,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();

      // Get max ref_id for new group
      const maxRefIdResult = await this.fetchMaxRefIdToInsertNewRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      const createData = [
        {
          ref_id: maxRefIdResult,
          group_name: payload.groupName,
          spec_group_type: USER_DEFINED,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          status: ACTIVE,
          created_date: currentDateTime,
          created_by: payload.createdBy
        }
      ];

      const result = await this.createRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        data: createData,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result[ZERO].id;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Finds sanity specification checklist groups by names (batch)
   * @param {Object} payload - The payload containing group names
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {Array<string>} payload.groupNames - Array of group names
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of group records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  findSanitySpecChecklistGroupsByNames = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_SANITY_SPEC_CHECKLIST_GROUPS_BY_NAMES,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.groupNames || payload.groupNames.length === ZERO) {
        return [];
      }

      const whereCondition = {
        group_name: { in: payload.groupNames },
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        status: ACTIVE
      };

      const groups = await this.fetchAllRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return groups;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Inserts multiple sanity specification checklist groups (batch)
   * @param {Object} payload - The payload containing groups data
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {Array<Object>} payload.groups - Array of {groupName} objects
   * @param {number} payload.createdBy - User creating records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of created group records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  insertSanitySpecChecklistGroupsBatch = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_SANITY_SPEC_CHECKLIST_GROUPS_BATCH,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.groups || payload.groups.length === ZERO) {
        return [];
      }

      const currentDateTime = new Date();
      const maxRefIdResult = await this.fetchMaxRefIdToInsertNewRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        correlationId,
        moduleName: MODULE_NAME
      });

      const createData = payload.groups.map((group, index) => ({
        ref_id: maxRefIdResult + index,
        group_name: group.groupName,
        spec_group_type: USER_DEFINED,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        status: ACTIVE,
        created_date: currentDateTime,
        created_by: payload.createdBy
      }));

      // Using mainTableInsert directly (without history table)
      const result = await this.baseDataAccessLayer.mainTableInsert({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        data: createData,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Batch updates sanity specification checklist group names (group LK)
   * @param {Object} payload - The payload containing groups data
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {Array<Object>} payload.groups - Array of {refId, groupName}
   * @param {number} payload.modifiedBy - User modifying records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Updated group records
   */
  updateSanitySpecChecklistGroupsIterative = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_SANITY_SPEC_CHECKLIST_GROUPS_ITERATIVE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.groups || payload.groups.length === ZERO) {
        return [];
      }

      const updatePayload = payload.groups.map(group => ({
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          ref_id: group.refId
        },
        data: {
          group_name: group.groupName
        }
      }));

      const result = await this.iterativeMultiRecordsUpdateWithTransaction({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        payload: updatePayload,
        modifiedBy: payload.modifiedBy,
        modifiedDate: new Date(),
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Batch inserts sanity specification checklist details
   * @param {Object} payload - The payload containing detail records
   * @param {number} payload.checklistId - The checklist ID
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {Array<Object>} payload.details - Array of detail data
   * @param {number} payload.createdBy - User creating the records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Created records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  insertSanitySpecChecklistDetailsBatch = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_SANITY_SPEC_CHECKLIST_DETAILS_BATCH,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.details || payload.details.length === ZERO) {
        return [];
      }

      const currentDateTime = new Date();
      const createData = payload.details.map(detail => ({
        fk_eqms_sanity_spec_checklist_applicable_group_id: detail.applicableGroupId,
        specification: detail.specification,
        display_order: detail.sequenceOrder,
        fk_eqms_status_lk_id: detail.statusId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        created_date: currentDateTime,
        created_by: payload.createdBy
      }));

      const result = await this.createRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_DETAIL_MODEL,
        data: createData,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Batch inserts sanity specification checklist applicable groups
   * @param {Object} payload - The payload containing applicable group records
   * @param {number} payload.checklistId - The checklist ID
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {Array<Object>} payload.groups - Array of { groupId, displayOrder }
   * @param {number} payload.createdBy - User creating the records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Created applicable group records
   */
  insertSanitySpecChecklistApplicableGroupsBatch = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_SANITY_SPEC_CHECKLIST_APPLICABLE_GROUPS_BATCH,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.groups || payload.groups.length === ZERO) {
        return [];
      }

      const currentDateTime = new Date();
      const createData = payload.groups.map(group => ({
        fk_eqms_sanity_spec_checklist_id: payload.checklistId,
        fk_eqms_sanity_spec_checklist_group_lk_id: group.groupId,
        display_order: group.displayOrder,
        status: ACTIVE,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        created_date: currentDateTime,
        created_by: payload.createdBy
      }));

      const result = await this.createRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_APPLICABLE_GROUP_MODEL,
        data: createData,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Batch updates sanity specification checklist applicable groups
   * @param {Object} payload - { tenantKey, organizationId, modifiedBy, groups: [] }
   * @param {string} correlationId
   * @param {import('@prisma/client').PrismaClient} db
   * @returns {Promise<Array>} Updated applicable group records
   */
  updateSanitySpecChecklistApplicableGroupsIterative = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_SANITY_SPEC_CHECKLIST_APPLICABLE_GROUPS_ITERATIVE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.groups || payload.groups.length === ZERO) {
        return [];
      }

      const updatePayload = payload.groups.map(group => ({
        condition: {
          id: group.applicableGroupId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        data: {
          fk_eqms_sanity_spec_checklist_group_lk_id: group.groupId,
          display_order: group.displayOrder
        }
      }));

      const result = await this.iterativeMultiRecordsUpdateWithTransaction({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_APPLICABLE_GROUP_MODEL,
        payload: updatePayload,
        modifiedBy: payload.modifiedBy,
        modifiedDate: new Date(),
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Batch update checklist details using single DB transaction (no awaits in loop)
   * @param {Object} payload - { tenantKey, organizationId, modifiedBy, details: [] }
   * @param {string} correlationId
   * @param {import('@prisma/client').PrismaClient} db
   * @returns {Promise<Array>} Updated records
   */
  updateSanitySpecChecklistDetailsIterative = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_SANITY_SPEC_CHECKLIST_DETAILS_ITERATIVE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Build update payload using base repository iterative method
      const updatePayload = payload.details.map(updateDetail => ({
        condition: {
          id: updateDetail.detailId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        data: {
          fk_eqms_sanity_spec_checklist_applicable_group_id: updateDetail.applicableGroupId,
          specification: updateDetail.specification,
          display_order: updateDetail.sequenceOrder,
          fk_eqms_status_lk_id: updateDetail.statusId
        }
      }));

      const result = await this.iterativeMultiRecordsUpdateWithTransaction({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_DETAIL_MODEL,
        payload: updatePayload,
        modifiedBy: payload.modifiedBy,
        modifiedDate: new Date(),
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Updates a sanity specification checklist detail record
   * @param {Object} payload - The payload containing detail update data
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.detailId - The detail ID to update
   * @param {number} payload.groupId - The group ID
   * @param {string} payload.specification - The specification text
   * @param {number} payload.sequenceOrder - The sequence order
   * @param {number} payload.statusId - The status ID (TWO for inactive)
   * @param {number} payload.modifiedBy - User modifying the record
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Updated record
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  updateSanitySpecChecklistDetail = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_SANITY_SPEC_CHECKLIST_DETAIL,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();

      const updateData = {
        fk_eqms_sanity_spec_checklist_applicable_group_id: payload.applicableGroupId,
        specification: payload.specification,
        display_order: payload.sequenceOrder,
        fk_eqms_status_lk_id: payload.statusId,
        modified_date: currentDateTime,
        modified_by: payload.modifiedBy
      };

      // If status is TWO, set detail status to inactive

      const result = await this.updateRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_DETAIL_MODEL,
        data: updateData,
        condition: {
          id: payload.detailId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        modifiedBy: payload.modifiedBy,
        modifiedDate: currentDateTime,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Inserts a new sanity specification checklist detail record
   * @param {Object} payload - The payload containing detail data
   * @param {number} payload.checklistId - The checklist ID
   * @param {number} payload.groupId - The group ID
   * @param {string} payload.specification - The specification text
   * @param {number} payload.sequenceOrder - The sequence order
   * @param {number} payload.statusId - The status ID
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.createdBy - User creating the record
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Created record
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  insertSanitySpecChecklistDetail = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_SANITY_SPEC_CHECKLIST_DETAIL,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();

      const createData = [
        {
          fk_eqms_sanity_spec_checklist_applicable_group_id: payload.applicableGroupId,
          specification: payload.specification,
          display_order: payload.sequenceOrder,
          fk_eqms_status_lk_id: payload.statusId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          created_date: currentDateTime,
          created_by: payload.createdBy
        }
      ];

      const result = await this.createRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_DETAIL_MODEL,
        data: createData,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * @description Fetches sanity specification checklist groups for dropdown
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.status] - Optional status filter (defaults to active)
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of group records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  findSanitySpecChecklistGroupDropdown = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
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
        fk_eqms_organization_id: payload.organizationId
      };

      if (payload.status !== undefined && payload.status !== null) {
        const parsedStatus = parseInt(payload.status);
        if (!isNaN(parsedStatus)) {
          whereCondition.status = parsedStatus;
        } else {
          whereCondition.status = ACTIVE;
        }
      } else {
        whereCondition.status = ACTIVE;
      }

      const joins = {
        select: {
          id: true,
          ref_id: true,
          group_name: true,
          status: true
        }
      };

      const groups = await this.fetchAllRecord({
        prisma: db,
        model: SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response =
        SanitySpecChecklistResponseDTO.getSanitySpecChecklistGroupDropdownResponseDTO(groups);
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
}

export default new SanitySpecChecklistRepository();
