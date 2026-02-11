/**
 * File Name: non-conformance-details-repository.js
 * Description: Repository layer for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

import baseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import nonConformanceDetailsConstants from '../constants/non-conformance-details-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { NonConformanceDetailsResponseDTO } from '../DTOs/non-conformance-details-dto.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_NON_CONFORMANCE_DETAILS_LIST,
    FIND_NON_CONFORMANCE_DETAILS_BY_ID,
    UPSERT_NON_CONFORMANCE_DETAILS,
    FIND_ACTION_PLAN_BY_ID,
    UPSERT_RETURN_DETAILS,
    UPSERT_SCRAP_DETAILS,
    UPSERT_REWORK_DETAILS,
    HARD_DELETE_ACTION_PLAN_DETAILS,
    UPSERT_NON_CONFORMANCE_FILES,
    UPDATE_NON_CONFORMANCE_FILES_STATUS
  },
  MODELS: {
    NON_CONFORMANCE_DETAILS_MODEL,
    INCOMING_INSPECTION_RESULTS_MODEL,
    INCOMING_INSPECTION_PART_DETAILS_MODEL,
    PURCHASE_ORDER_PART_DETAIL_MODEL,
    PURCHASE_ORDER_MODEL,
    PART_LK_MODEL,
    PART_CATEGORY_MODEL,
    ACTION_PLANNED_LK_MODEL,
    ACTION_PLANNED_RETURN_DETAILS_MODEL,
    ACTION_PLANNED_SCRAP_DETAILS_MODEL,
    ACTION_PLANNED_REWORK_DETAILS_MODEL,
    NON_CONFORMANCE_SUPPORTING_FILES_MODEL,
    VENDOR_PART_CATEGORY_MAPPER_MODEL,
    EQMS_ACTION_PLANNED_LK
  },
  ACTION_PLAN_SLUGS
} = nonConformanceDetailsConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE, DELETE, UPSERT }
  },
  INDEXES: { ZERO },
  MODULE_TYPE: { REPO },
  DB_CONSTANT: { BASE_VERSION },
  STATUS_VALUE: { ACTIVE, INACTIVE }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class NonConformanceDetailsRepository extends baseRepository {
  /**
   * Fetches a list of non-conformance details with purchase and part information
   * @description Retrieves non-conformance data with related tables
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
  findNonConformanceDetailsList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_NON_CONFORMANCE_DETAILS_LIST,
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

      if (payload.status !== null) {
        whereCondition.status = payload.status;
      }

      const joins = {
        select: {
          id: true,
          part_number: true,
          part_name: true,
          status: true,
          eqms_part_category: {
            select: {
              part_category_name: true
            }
          },
          eqms_purchase_order_part_detail: {
            select: {
              eqms_purchase_order: {
                select: {
                  id: true,
                  po_number: true,
                  po_date: true,
                }
              },
              eqms_sanity_check_inspection: {
                select: {
                  eqms_goods_inward_detail: {
                    select: {
                      eqms_incoming_inspection_part_details: {
                        ...(payload.status && { where: { status: payload.status } }),
                        select: {
                          id: true,
                          eqms_incoming_inspection_results: {
                            ...(payload.status && { where: { status: payload.status } }),
                            select: {
                              id: true,
                              eqms_non_conformance_details: {
                                ...(payload.status && { where: { status: payload.status } }),
                                select: {
                                  id: true
                                }
                              },
                              eqms_incoming_inspection_deviation_note: {
                                ...(payload.status && { where: { status: payload.status } }),
                                select: {
                                  id: true,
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
          },
        }
      };


      const nonConformanceList = await this.fetchAllRecord({
        prisma: db,
        model: PART_LK_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });
      const response = NonConformanceDetailsResponseDTO
        .getNonConformanceDetailsListResponseDTO(nonConformanceList);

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
  findNonConformanceDetailsById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_NON_CONFORMANCE_DETAILS_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        id: payload.inspectionResultId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const joins = {
        select: {
          id: true,
          remarks: true,
          created_date: true,
          inspection_quantity: true,
          eqms_incoming_inspection_batch_results:{
            select: {
              id: true,
              batch_number: true,
            }
          },
          eqms_incoming_inspection_part_details: {
            select: {
              id: true,
              eqms_goods_inward_detail: {
                select: {
                  eqms_sanity_check_inspection: {
                    select: {
                      eqms_purchase_order_part_detail: {
                        select: {
                          id: true,
                          eqms_part_lk: {
                            where: {
                              eqms_tenant_key: payload.tenantKey,
                              fk_eqms_organization_id: payload.organizationId,
                              status: ACTIVE
                            },
                            select: {
                              id: true,
                              part_number: true,
                              part_name: true,
                              aql: true,
                              drawing_number: true,
                              type: true,
                              eqms_sample_order_inspection_criteria: {
                                select: {
                                  eqms_sample_order_inspection_specification: {
                                    select: {
                                      eqms_sample_order_insp_spec_results: {
                                        select: {
                                          serial_number: true
                                        }
                                      }
                                    }
                                  }
                                }
                              },
                              eqms_part_location_details: {
                                select: {
                                  id: true,
                                  floor: true,
                                  room: true,
                                  shelf_details: true,
                                  unit_name: true,
                                  address: true,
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
          },
          eqms_non_conformance_details: {
            where: payload.nonConformanceDetailsId
              ? {
                id: payload.nonConformanceDetailsId,
                eqms_tenant_key: payload.tenantKey,
                fk_eqms_organization_id: payload.organizationId
              }
              : {
                eqms_tenant_key: payload.tenantKey,
                fk_eqms_organization_id: payload.organizationId
              },
            select: {
              id: true,
              defects_description: true,
              status: true,
              fk_eqms_action_planned_lk_id: true,
              eqms_action_planned_lk: {
                select: {
                  id: true,
                  ref_id: true,
                  action_planned: true
                }
              },
              eqms_action_planned_return_details: {
                select: {
                  id: true,
                  return_description: true,
                  status: true,
                }
              },
              eqms_action_planned_scrap_details: {
                select: {
                  id: true,
                  scrap_description: true,
                  scrap_disposal_remarks: true,
                  status: true,
                }
              },
              eqms_action_planned_rework_details: {
                select: {
                  id: true,
                  fk_eqms_organization_employee_id: true,
                  rework_instructions: true,
                  status: true
                }
              },
              eqms_non_conformance_details_supporting_files: {
                where: {
                  status: ACTIVE
                },
                select: {
                  id: true,
                  fk_eqms_file_id: true,
                  status: true
                }
              }
            }
          }
        }
      };

      const nonConformanceDetails = await this.fetchAllRecord({
        prisma: db,
        model: INCOMING_INSPECTION_RESULTS_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });
      const response = NonConformanceDetailsResponseDTO
        .getNonConformanceDetailsByIdResponseDTO(nonConformanceDetails);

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
   * Finds action plan details by action plan ID
   * @description Retrieves action plan lookup information
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.actionPlanId - The action plan ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Action plan record
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  findActionPlanById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_ACTION_PLAN_BY_ID,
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
        ref_id: payload.actionPlanId,
        status: ACTIVE
      };

      const actionPlan = await this.fetchRecord({
        prisma: db,
        model: ACTION_PLANNED_LK_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return actionPlan;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Hard deletes existing action plan details for a non-conformance
   * @description Deletes records from return, scrap, and rework tables
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.nonConformanceDetailsId - The non-conformance details ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  hardDeleteActionPlanDetails = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: HARD_DELETE_ACTION_PLAN_DETAILS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: DELETE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_non_conformance_details_id: payload.nonConformanceDetailsId
      };

      await db[ACTION_PLANNED_RETURN_DETAILS_MODEL].deleteMany({
        where: whereCondition
      });

      await db[ACTION_PLANNED_SCRAP_DETAILS_MODEL].deleteMany({
        where: whereCondition
      });

      await db[ACTION_PLANNED_REWORK_DETAILS_MODEL].deleteMany({
        where: whereCondition
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Upserts return details for non-conformance
   * @description Creates or updates return details
   * @param {Object} payload - The payload containing data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Created/updated return details
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  upsertReturnDetails = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_RETURN_DETAILS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      const returnData = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_non_conformance_details_id: payload.nonConformanceDetailsId,
        return_description: payload.returnDetails,
        status: ACTIVE,
        created_date: currentDateTime,
        created_by: payload.createdBy,
        modified_date: currentDateTime,
        modified_by: payload.updatedBy
      };

      const result = await this.createRecord({
        prisma: db,
        model: ACTION_PLANNED_RETURN_DETAILS_MODEL,
        data: [returnData],
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result[ZERO];
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Upserts scrap details for non-conformance
   * @description Creates or updates scrap details
   * @param {Object} payload - The payload containing data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Created/updated scrap details
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  upsertScrapDetails = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_SCRAP_DETAILS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      const scrapData = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_non_conformance_details_id: payload.nonConformanceDetailsId,
        scrap_description: payload.scrapDescription,
        scrap_disposal_remarks: payload.disposalInformation,
        status: ACTIVE,
        created_date: currentDateTime,
        created_by: payload.createdBy,
        modified_date: currentDateTime,
        modified_by: payload.updatedBy
      };

      const result = await this.createRecord({
        prisma: db,
        model: ACTION_PLANNED_SCRAP_DETAILS_MODEL,
        data: [scrapData],
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result[ZERO];
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Upserts rework details for non-conformance
   * @description Creates or updates rework details
   * @param {Object} payload - The payload containing data
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Created/updated rework details
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  upsertReworkDetails = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_REWORK_DETAILS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      const reworkData = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_non_conformance_details_id: payload.nonConformanceDetailsId,
        fk_eqms_organization_employee_id: payload.employeeId,
        rework_instructions: payload.reworkInstruction,
        status: ACTIVE,
        created_date: currentDateTime,
        created_by: payload.createdBy,
        modified_date: currentDateTime,
        modified_by: payload.updatedBy
      };

      const result = await this.createRecord({
        prisma: db,
        model: ACTION_PLANNED_REWORK_DETAILS_MODEL,
        data: [reworkData],
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result[ZERO];
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Upserts non-conformance details with action plan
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
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      let nonConformanceRecord;
      const actionPlanId = await this.fetchIdUsingSlug({
        prisma: db,
        model: EQMS_ACTION_PLANNED_LK,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          status: ACTIVE,
          slug: payload.actionPlanSlug
        },
        correlationId,
        moduleName: MODULE_NAME
      });
      if (payload.nonConformanceDetailsId) {
        const whereCondition = {
          id: payload.nonConformanceDetailsId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        };

        const updateData = {
          defects_description: payload.defectDetails,
          fk_eqms_action_planned_lk_id: actionPlanId?.ref_id || null,
          status: ACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        const record = await this.updateRecord({
          prisma: db,
          model: NON_CONFORMANCE_DETAILS_MODEL,
          data: updateData,
          condition: whereCondition,
          modifiedBy: payload.updatedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME,
          useTransaction: false
        });
        nonConformanceRecord = record[ZERO];
      } else {
        const createData = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_incoming_inspection_results_id: payload.inspectionResultId,
          fk_eqms_action_planned_lk_id: actionPlanId?.ref_id || null,
          defects_description: payload.defectDetails,
          status: ACTIVE,
          created_date: currentDateTime,
          created_by: payload.createdBy
        };

        const result = await this.createRecord({
          prisma: db,
          model: NON_CONFORMANCE_DETAILS_MODEL,
          data: [createData],
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });

        nonConformanceRecord = result[ZERO];
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return nonConformanceRecord;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Creates file mappings for non-conformance details
   * @description Inserts file records into supporting files table
   * @param {Object} payload - The payload containing file data
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.nonConformanceDetailsId - The non-conformance details ID
   * @param {Array} payload.uploadedFiles - Array of uploaded file objects
   * @param {number} payload.createdBy - User ID who created the records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  upsertNonConformanceFiles = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_NON_CONFORMANCE_FILES,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const {
        tenantKey,
        organizationId,
        nonConformanceDetailsId,
        uploadedFiles,
        createdBy
      } = payload;

      if (uploadedFiles && uploadedFiles.length > ZERO) {
        const fileRecords = uploadedFiles.map(file => ({
          eqms_tenant_key: tenantKey,
          fk_eqms_organization_id: organizationId,
          fk_eqms_non_conformance_details_id: nonConformanceDetailsId,
          fk_eqms_file_id: file.asset_id,
          status: ACTIVE,
          created_date: new Date(),
          created_by: createdBy
        }));

        await this.createRecord({
          prisma: db,
          model: NON_CONFORMANCE_SUPPORTING_FILES_MODEL,
          data: fileRecords,
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Updates status to INACTIVE for non-conformance supporting files
   * @description Soft deletes file mappings by setting status to INACTIVE
   * @param {Object} payload - The payload containing file deletion data
   * @param {string} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.nonConformanceDetailsId - The non-conformance details ID
   * @param {Array<number>} payload.fileIds - Array of file IDs to deactivate
   * @param {number} payload.updatedBy - User ID who updated the records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  updateNonConformanceFilesStatus = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_NON_CONFORMANCE_FILES_STATUS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      if (!payload.fileIds || payload.fileIds.length === ZERO) {
        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);
        return;
      }

      const currentDateTime = new Date();

      const whereCondition = {
        fk_eqms_non_conformance_details_id: payload.nonConformanceDetailsId,
        fk_eqms_file_id: { in: payload.fileIds },
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        status: ACTIVE
      };

      const updateData = {
        status: INACTIVE
      };

      await this.updateRecord({
        prisma: db,
        model: NON_CONFORMANCE_SUPPORTING_FILES_MODEL,
        data: updateData,
        condition: whereCondition,
        modifiedBy: payload.updatedBy,
        modifiedDate: currentDateTime,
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
}

export default new NonConformanceDetailsRepository();

