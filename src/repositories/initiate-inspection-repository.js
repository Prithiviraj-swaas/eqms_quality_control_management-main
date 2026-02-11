/**
 * File Name: initiate-inspection-repository.js
 * Description: Repository layer for Initiate Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * Classification: Confidential
 */

import BaseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import initiateInspectionConstants from '../constants/initiate-inspection-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_OR_CREATE_INCOMING_INSPECTION_PART_DETAILS,
    UPSERT_INCOMING_INSPECTION_RESULTS,
    INSERT_SUPPORTING_FILES,
    UPSERT_SPECIFICATION_RESULTS,
    UPSERT_DEVIATION_NOTE,
    UPDATE_SUPPORTING_FILES_STATUS,
    FIND_INITIATE_INSPECTION_BY_ID,
    FIND_INITIATE_INSPECTION_UNIT_BY_ID,
    FIND_INITIATE_INSPECTION_BATCH_BY_ID,
    FIND_PART_QUANTITY_TYPE_BY_GOODS_INWARD_DETAIL_ID,
    UPSERT_UNIT_RESULTS,
    UPSERT_BATCH_RESULTS,
    UPSERT_SPEC_UNIT_RESULTS,
    UPSERT_SPEC_BATCH_RESULTS,
    INACTIVE_UNIT_RESULTS_NOT_IN_PAYLOAD,
    INACTIVE_BATCH_RESULTS_NOT_IN_PAYLOAD,
    INACTIVE_SPEC_BATCH_RESULTS_NOT_IN_PAYLOAD
  },
  MODELS: {
    INCOMING_INSPECTION_PART_DETAILS_MODEL,
    INCOMING_INSPECTION_RESULTS_MODEL,
    INCOMING_INSPECTION_RESULTS_SUPPORTING_FILES_MODEL,
    INCOMING_INSP_SPEC_RESULTS_MODEL,
    INCOMING_INSPECTION_DEVIATION_NOTE_MODEL,
    GOODS_INWARD_DETAIL_MODEL,
    INCOMING_INSPECTION_UNIT_RESULTS_MODEL,
    INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
    INCOMING_INSP_SPEC_UNIT_RESULTS_MODEL,
    INCOMING_INSP_SPEC_BATCH_RESULTS_MODEL
  }
} = initiateInspectionConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT, INSERT, UPDATE }
  },
  MODULE_TYPE: { REPO },
  STATUS_VALUE: { ACTIVE, INACTIVE },
  DB_CONSTANTS: { BASE_VERSION },
  INDEXES: { ZERO }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

/**
 * Helper function to build common where condition for tenant and organization
 * @description Creates standard where condition for active records
 * @param {number} tenantKey - Tenant identifier
 * @param {number} organizationId - Organization identifier
 * @returns {Object} Where condition object
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildTenantOrgWhereCondition(tenantKey, organizationId) {
  return {
    eqms_tenant_key: tenantKey,
    fk_eqms_organization_id: organizationId,
    status: ACTIVE
  };
}

/**
 * Helper function to build common goods inward detail base joins
 * @description Creates base joins structure for goods inward detail with part information
 * @param {number} tenantKey - Tenant identifier
 * @param {number} organizationId - Organization identifier
 * @returns {Object} Base joins object
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildGoodsInwardBaseJoins(tenantKey, organizationId) {
  return {
    select: {
      id: true,
      received_quantity: true,
      eqms_sanity_check_inspection: {
        where: {
          status: ACTIVE
        },
        select: {
          supply_reference_number: true,
          supply_received: true,
          eqms_purchase_order_part_detail: {
            where: {
              fk_eqms_status_lk_id: ACTIVE
            },
            select: {
              quantity: true,
              eqms_purchase_order: {
                select: {
                  po_number: true
                }
              },
              eqms_part_lk: {
                where: {
                  status: ACTIVE
                },
                select: {
                  part_number: true,
                  aql: true,
                  drawing_number: true,
                  part_description: true,
                  type: true,
                  eqms_bom_assembly_parts: {
                    select: {
                      eqms_pre_prod_bom_assembly_part_item_details: {
                        select: {
                          eqms_pre_prod_bom_applicable_settings: {
                            select: {
                              eqms_pre_prod_incoming_inspection_specification: {
                                select: {
                                  fk_eqms_equipment_lk_id: true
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
      },
      eqms_incoming_inspection_part_details: {
        where: buildTenantOrgWhereCondition(tenantKey, organizationId),
        select: {
          id: true
        }
      }
    }
  };
}

/**
 * Helper function to build verification result lookup select
 * @description Creates select object for verification result lookup
 * @returns {Object} Verification result lookup select
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildVerificationResultSelect() {
  return {
    select: {
      verification_result: true,
      slug: true
    }
  };
}

/**
 * Helper function to build spec results select with verification lookup
 * @description Creates select object for spec results with verification result lookup
 * @param {number} tenantKey - Tenant identifier
 * @param {number} organizationId - Organization identifier
 * @param {Array} orderByFields - Array of orderBy fields
 * @returns {Object} Spec results select object
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildSpecResultsSelect(tenantKey, organizationId, orderByFields) {
  const tenantOrgWhere = buildTenantOrgWhereCondition(tenantKey, organizationId);
  return {
    where: tenantOrgWhere,
    select: {
      id: true,
      fk_eqms_incoming_inspection_spec_criteria_id: true,
      test_observation: true,
      fk_eqms_verification_result_lk_id: true,
      eqms_verification_result_lk: buildVerificationResultSelect()
    },
    orderBy: orderByFields
  };
}

/**
 * Helper function to build common inspection results select fields
 * @description Creates common select fields for inspection results
 * @param {number} tenantKey - Tenant identifier
 * @param {number} organizationId - Organization identifier
 * @returns {Object} Inspection results select object
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildInspectionResultsSelect(tenantKey, organizationId) {
  const tenantOrgWhere = buildTenantOrgWhereCondition(tenantKey, organizationId);

  return {
    id: true,
    inspection_quantity: true,
    batch_recieved: true,
    units_per_batch: true,
    units_to_be_tested_per_batch: true,
    fk_eqms_organization_employee_id: true,
    inspected_date: true,
    fk_eqms_verification_result_lk_id: true,
    remarks: true,
    fk_eqms_equipment_item_id: true,
    rejection_per_batch: true,
    eqms_equipment_item: {
      where: {
        status: ACTIVE
      },
      select: {
        id: true,
        eqms_equipment_calibration_details: {
          where: tenantOrgWhere,
          select: {
            calibration_status: true,
            calibration_date: true,
            calibration_due_date: true,
            fk_eqms_file_id: true
          }
        }
      }
    },
    eqms_incoming_inspection_deviation_note: {
      where: tenantOrgWhere,
      select: {
        id: true,
        fk_eqms_selection_lk_id: true,
        deviation_reason: true,
        deviation_comments: true,
        decision_reason: true,
        eqms_selection_lk: {
          select: {
            selection_type: true
          }
        }
      }
    },
    eqms_incoming_inspection_results_supporting_files: {
      where: tenantOrgWhere,
      select: {
        fk_eqms_file_id: true
      }
    }
  };
}

/**
 * Helper function to build common repository fetch structure
 * @description Creates common structure for fetching inspection data
 * @param {Object} payload - Payload with tenantKey, organizationId, goodsInwardDetailId
 * @returns {Object} Object containing whereCondition, tenantOrgWhere, baseJoins, inspectionResultsBase
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildCommonFetchStructure(payload) {
  const whereCondition = {
    id: payload.goodsInwardDetailId,
    ...buildTenantOrgWhereCondition(payload.tenantKey, payload.organizationId)
  };

  const tenantOrgWhere = buildTenantOrgWhereCondition(payload.tenantKey, payload.organizationId);
  const baseJoins = buildGoodsInwardBaseJoins(payload.tenantKey, payload.organizationId);
  const inspectionResultsBase = buildInspectionResultsSelect(
    payload.tenantKey,
    payload.organizationId
  );

  return {
    whereCondition,
    tenantOrgWhere,
    baseJoins,
    inspectionResultsBase
  };
}

/**
 * Helper function to build common goods inward detail joins structure
 * @description Creates common joins structure for goods inward detail queries
 * @param {Object} baseJoins - Base joins object
 * @param {Object} tenantOrgWhere - Tenant and organization where condition
 * @param {Object} inspectionResultsSelect - Inspection results select object
 * @returns {Object} Joins object for goods inward detail
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildGoodsInwardDetailJoins(baseJoins, tenantOrgWhere, inspectionResultsSelect) {
  return {
    select: {
      id: true,
      received_quantity: true,
      eqms_sanity_check_inspection: baseJoins.select.eqms_sanity_check_inspection,
      eqms_incoming_inspection_part_details: {
        where: tenantOrgWhere,
        select: {
          id: true,
          eqms_incoming_inspection_results: {
            where: tenantOrgWhere,
            select: inspectionResultsSelect
          }
        }
      }
    }
  };
}

class InitiateInspectionRepository extends BaseRepository {
  /**
   * Helper method to initialize logger objects
   * @description Reduces duplication of logger initialization code
   * @private
   * @function initializeLogger
   * @param {string} correlationId - Correlation ID for logs
   * @param {string} methodName - Method name constant
   * @param {string} process - Process type (FETCH, INSERT, UPDATE, UPSERT)
   * @returns {Object} Object containing commonLoggerObj and messageObj
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  initializeLogger(correlationId, methodName, process) {
    const commonLoggerObj = createCommonLoggerObj(correlationId, methodName, MODULE_NAME, INFO);
    const messageObj = { process, module: MODULE_NAME, type: REPO };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    return { commonLoggerObj, messageObj };
  }

  /**
   * Helper method to end logging
   * @description Reduces duplication of end logging code
   * @private
   * @function endLogging
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  endLogging(commonLoggerObj, messageObj) {
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
  }

  /**
   * Helper method to handle errors with logging
   * @description Reduces duplication of error handling code
   * @private
   * @function handleError
   * @param {Object} commonLoggerObj - Logger object
   * @param {Error} error - Error object
   * @throws {Error} Re-throws the error
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  handleError(commonLoggerObj, error) {
    commonLoggerObj.type = ERROR;
    const errLog = createLogMessageObj(commonLoggerObj);
    logger.error(errLog);
    throw error;
  }

  /**
   * Helper method for early return with logging
   * @description Handles early return scenarios with proper logging
   * @private
   * @function earlyReturnWithLogging
   * @param {Object} commonLoggerObj - Logger object
   * @param {Object} messageObj - Message object
   * @param {*} returnValue - Value to return (optional)
   * @returns {*} The return value if provided
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  earlyReturnWithLogging(commonLoggerObj, messageObj, returnValue = undefined) {
    this.endLogging(commonLoggerObj, messageObj);
    return returnValue;
  }

  /**
   * Helper method to build where condition with ID and tenant/org
   * @description Creates where condition with ID, tenant, and organization
   * @private
   * @function buildWhereConditionWithId
   * @param {number} id - Record ID
   * @param {number} tenantKey - Tenant identifier
   * @param {number} organizationId - Organization identifier
   * @returns {Object} Where condition object
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  buildWhereConditionWithId(id, tenantKey, organizationId) {
    return {
      id,
      eqms_tenant_key: tenantKey,
      fk_eqms_organization_id: organizationId
    };
  }

  /**
   * Helper method to execute update record with common pattern
   * @description Executes updateRecord with standard parameters
   * @private
   * @function executeUpdateRecord
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {string} params.model - Model name
   * @param {Object} params.updateData - Data to update
   * @param {Object} params.whereCondition - Where condition
   * @param {number} params.updatedBy - User ID who updated
   * @param {Date} params.currentDateTime - Current date time
   * @param {string} params.correlationId - Correlation ID
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async executeUpdateRecord({
    db,
    model,
    updateData,
    whereCondition,
    updatedBy,
    currentDateTime,
    correlationId
  }) {
    await this.updateRecord({
      prisma: db,
      model,
      data: updateData,
      condition: whereCondition,
      modifiedBy: updatedBy,
      modifiedDate: currentDateTime,
      correlationId,
      moduleName: MODULE_NAME,
      useTransaction: false
    });
  }

  /**
   * Helper method to build base create data structure
   * @description Creates base data structure with tenant, organization, status, and timestamps
   * @private
   * @function buildBaseCreateData
   * @param {Object} params - Parameters object
   * @param {number} params.tenantKey - Tenant identifier
   * @param {number} params.organizationId - Organization identifier
   * @param {Date} params.currentDateTime - Current date time
   * @param {number} params.createdBy - User ID who created the record
   * @param {Object} params.additionalData - Additional data fields to include
   * @returns {Object} Base create data object
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  buildBaseCreateData({
    tenantKey,
    organizationId,
    currentDateTime,
    createdBy,
    additionalData = {}
  }) {
    return {
      eqms_tenant_key: tenantKey,
      fk_eqms_organization_id: organizationId,
      status: ACTIVE,
      created_date: currentDateTime,
      created_by: createdBy,
      ...additionalData
    };
  }

  /**
   * Helper method to execute create record with common pattern
   * @description Executes createRecord with standard parameters
   * @private
   * @function executeCreateRecord
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {string} params.model - Model name
   * @param {Array|Object} params.data - Data to create (array or single object)
   * @param {string} params.correlationId - Correlation ID
   * @returns {Promise<Array>} Created records
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async executeCreateRecord({ db, model, data, correlationId }) {
    const dataArray = Array.isArray(data) ? data : [data];
    return await this.createRecord({
      prisma: db,
      model,
      data: dataArray,
      latestVersion: BASE_VERSION,
      correlationId,
      moduleName: MODULE_NAME
    });
  }

  /**
   * Helper method to execute fetch record with common pattern
   * @description Executes fetchRecord with standard parameters
   * @private
   * @function executeFetchRecord
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {string} params.model - Model name
   * @param {Object} params.data - Where condition data
   * @param {string} params.correlationId - Correlation ID
   * @returns {Promise<Object|null>} Fetched record or null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async executeFetchRecord({ db, model, data, correlationId }) {
    return await this.fetchRecord({
      prisma: db,
      model,
      data,
      correlationId,
      moduleName: MODULE_NAME
    });
  }

  /**
   * Helper method to execute fetch all records with common pattern
   * @description Executes fetchAllRecord with standard parameters
   * @private
   * @function executeFetchAllRecord
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {string} params.model - Model name
   * @param {Object} params.data - Where condition data
   * @param {Object} params.joins - Joins object (optional)
   * @param {string} params.correlationId - Correlation ID
   * @returns {Promise<Array>} Fetched records
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async executeFetchAllRecord({ db, model, data, joins, correlationId }) {
    return await this.fetchAllRecord({
      prisma: db,
      model,
      data,
      joins,
      correlationId,
      moduleName: MODULE_NAME
    });
  }

  /**
   * Helper method to fetch unit result by inspection result ID
   * @description Fetches unit result by inspection result ID
   * @private
   * @function fetchAndValidateUnitResult
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {number} params.tenantKey - Tenant identifier
   * @param {number} params.organizationId - Organization identifier
   * @param {number} params.incomingInspectionResultId - Incoming inspection result ID
   * @param {string} params.correlationId - Correlation ID
   * @returns {Promise<Object|null>} Unit result object or null if not found
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async fetchAndValidateUnitResult({
    db,
    tenantKey,
    organizationId,
    incomingInspectionResultId,
    correlationId
  }) {
    return await this.executeFetchRecord({
      db,
      model: INCOMING_INSPECTION_UNIT_RESULTS_MODEL,
      data: {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_incoming_inspection_results_id: incomingInspectionResultId,
        status: ACTIVE
      },
      correlationId
    });
  }

  /**
   * Helper method to fetch spec unit results by unit result ID
   * @description Fetches spec unit results for a given unit result
   * @private
   * @function fetchSpecUnitResultsByUnitResultId
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {number} params.tenantKey - Tenant identifier
   * @param {number} params.organizationId - Organization identifier
   * @param {number} params.unitResultId - Unit result ID
   * @param {string} params.correlationId - Correlation ID
   * @param {Object} params.selectFields - Select fields for joins (optional)
   * @returns {Promise<Array>} Spec unit results
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async fetchSpecUnitResultsByUnitResultId({
    db,
    tenantKey,
    organizationId,
    unitResultId,
    correlationId,
    selectFields = { id: true }
  }) {
    return await this.executeFetchAllRecord({
      db,
      model: INCOMING_INSP_SPEC_UNIT_RESULTS_MODEL,
      data: {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_incoming_inspection_unit_results_id: unitResultId,
        status: ACTIVE
      },
      joins: {
        select: selectFields
      },
      correlationId
    });
  }

  /**
   * Helper method to fetch batch results by inspection result ID
   * @description Fetches batch results for a given inspection result
   * @private
   * @function fetchBatchResultsByInspectionResultId
   * @param {Object} params - Parameters object
   * @param {import('@prisma/client').PrismaClient} params.db - Prisma client
   * @param {number} params.tenantKey - Tenant identifier
   * @param {number} params.organizationId - Organization identifier
   * @param {number} params.incomingInspectionResultId - Incoming inspection result ID
   * @param {string} params.correlationId - Correlation ID
   * @param {Object} params.selectFields - Select fields for joins (optional)
   * @returns {Promise<Array>} Batch results
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async fetchBatchResultsByInspectionResultId({
    db,
    tenantKey,
    organizationId,
    incomingInspectionResultId,
    correlationId,
    selectFields = { id: true, batch_number: true }
  }) {
    return await this.executeFetchAllRecord({
      db,
      model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
      data: {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_incoming_inspection_results_id: incomingInspectionResultId,
        status: ACTIVE
      },
      joins: {
        select: selectFields
      },
      correlationId
    });
  }

  /**
   * Repository method to find or create incoming inspection part details
   * @function findOrCreateIncomingInspectionPartDetails
   * @param {Object} payload - Criteria payload
   * @param {number} payload.goodsInwardDetailId - Goods inward detail ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.createdBy - User ID who created the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<number>} Incoming inspection part details ID
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async findOrCreateIncomingInspectionPartDetails(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_OR_CREATE_INCOMING_INSPECTION_PART_DETAILS,
      FETCH
    );
    try {
      // Try to find existing record
      const existingRecord = await this.executeFetchRecord({
        db,
        model: INCOMING_INSPECTION_PART_DETAILS_MODEL,
        data: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_goods_inward_detail_id: payload.goodsInwardDetailId,
          status: ACTIVE
        },
        correlationId
      });

      if (existingRecord) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj, existingRecord.id);
      }

      // Create new record if not found
      const currentDateTime = new Date();
      const createData = this.buildBaseCreateData({
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        currentDateTime,
        createdBy: payload.createdBy,
        additionalData: {
          fk_eqms_goods_inward_detail_id: payload.goodsInwardDetailId
        }
      });

      const result = await this.executeCreateRecord({
        db,
        model: INCOMING_INSPECTION_PART_DETAILS_MODEL,
        data: createData,
        correlationId
      });

      this.endLogging(commonLoggerObj, messageObj);
      return result[ZERO].id;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to upsert incoming inspection results
   * @function upsertIncomingInspectionResults
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<number>} Incoming inspection results ID
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async upsertIncomingInspectionResults(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_INCOMING_INSPECTION_RESULTS,
      UPSERT
    );
    try {
      const currentDateTime = new Date();
      let incomingInspectionResultId;

      if (payload.incomingInspectionResultId && payload.incomingInspectionResultId !== '') {
        // Update existing record
        const whereCondition = this.buildWhereConditionWithId(
          payload.incomingInspectionResultId,
          payload.tenantKey,
          payload.organizationId
        );

        const updateData = {
          fk_eqms_incoming_inspection_part_details_id: payload.incomingInspectionPartDetailsId,
          inspection_quantity: payload.inspectionQuantity,
          batch_recieved: payload.batchReceived,
          units_per_batch: payload.unitPerBatch,
          units_to_be_tested_per_batch: payload.unitTestedPerBatch,
          fk_eqms_equipment_item_id: payload.equipmentItemId,
          fk_eqms_organization_employee_id: payload.inspectedBy,
          inspected_date: payload.inspectedDate ? new Date(payload.inspectedDate) : null,
          remarks: payload.remarks,
          fk_eqms_verification_result_lk_id: payload.inspectionResult,
          rejection_per_batch: payload.rejectionPerBatch,
          rejection_confirmation: payload.rejectionConfirmation,
          fk_eqms_part_quantity_type_lk_id: payload.partQuantityTypeId,
          status: ACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        await this.executeUpdateRecord({
          db,
          model: INCOMING_INSPECTION_RESULTS_MODEL,
          updateData,
          whereCondition,
          updatedBy: payload.updatedBy,
          currentDateTime,
          correlationId
        });

        incomingInspectionResultId = payload.incomingInspectionResultId;
      } else {
        // Create new record
        const createData = this.buildBaseCreateData({
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          currentDateTime,
          createdBy: payload.createdBy,
          additionalData: {
            fk_eqms_incoming_inspection_part_details_id: payload.incomingInspectionPartDetailsId,
            inspection_quantity: payload.inspectionQuantity,
            batch_recieved: payload.batchReceived,
            units_per_batch: payload.unitPerBatch,
            units_to_be_tested_per_batch: payload.unitTestedPerBatch,
            fk_eqms_equipment_item_id: payload.equipmentItemId,
            fk_eqms_organization_employee_id: payload.inspectedBy,
            inspected_date: payload.inspectedDate ? new Date(payload.inspectedDate) : null,
            remarks: payload.remarks,
            fk_eqms_verification_result_lk_id: payload.inspectionResult,
            rejection_per_batch: payload.rejectionPerBatch,
            rejection_confirmation: payload.rejectionConfirmation,
            fk_eqms_part_quantity_type_lk_id: payload.partQuantityTypeId
          }
        });

        const result = await this.executeCreateRecord({
          db,
          model: INCOMING_INSPECTION_RESULTS_MODEL,
          data: createData,
          correlationId
        });

        incomingInspectionResultId = result[ZERO].id;
      }

      this.endLogging(commonLoggerObj, messageObj);
      return incomingInspectionResultId;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to insert supporting files
   * @function insertSupportingFiles
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async insertSupportingFiles(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      INSERT_SUPPORTING_FILES,
      INSERT
    );
    try {
      const currentDateTime = new Date();
      const supportingFilesData = payload.documentUpload.map(file =>
        this.buildBaseCreateData({
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          currentDateTime,
          createdBy: payload.createdBy,
          additionalData: {
            fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
            fk_eqms_file_id: file.asset_id
          }
        })
      );

      await this.executeCreateRecord({
        db,
        model: INCOMING_INSPECTION_RESULTS_SUPPORTING_FILES_MODEL,
        data: supportingFilesData,
        correlationId
      });

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to update supporting files status
   * @function updateSupportingFilesStatus
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async updateSupportingFilesStatus(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPDATE_SUPPORTING_FILES_STATUS,
      UPDATE
    );
    try {
      if (!payload.fileIds || payload.fileIds.length === 0) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      const currentDateTime = new Date();
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
        fk_eqms_file_id: {
          in: payload.fileIds
        }
      };

      const updateData = {
        status: INACTIVE,
        modified_date: currentDateTime,
        modified_by: payload.updatedBy
      };

      await this.executeUpdateRecord({
        db,
        model: INCOMING_INSPECTION_RESULTS_SUPPORTING_FILES_MODEL,
        updateData,
        whereCondition,
        updatedBy: payload.updatedBy,
        currentDateTime,
        correlationId
      });

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to upsert deviation note
   * @function upsertDeviationNote
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  async upsertDeviationNote(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_DEVIATION_NOTE,
      UPSERT
    );
    try {
      if (!payload.deviationNote) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      const currentDateTime = new Date();
      const deviationNote = payload.deviationNote;

      if (deviationNote.deviation_note_id) {
        // Update existing record
        const whereCondition = this.buildWhereConditionWithId(
          deviationNote.deviation_note_id,
          payload.tenantKey,
          payload.organizationId
        );

        const updateData = {
          fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
          deviation_reason: deviationNote.reason_for_deviation || null,
          deviation_comments: deviationNote.deviation_comments || null,
          decision_reason: deviationNote.reason_decision || null,
          fk_eqms_selection_lk_id: deviationNote.deviation_approval || null,
          status: ACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        await this.executeUpdateRecord({
          db,
          model: INCOMING_INSPECTION_DEVIATION_NOTE_MODEL,
          updateData,
          whereCondition,
          updatedBy: payload.updatedBy,
          currentDateTime,
          correlationId
        });
      } else {
        // Create new record
        const createData = this.buildBaseCreateData({
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          currentDateTime,
          createdBy: payload.createdBy,
          additionalData: {
            fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
            deviation_reason: deviationNote.reason_for_deviation || null,
            deviation_comments: deviationNote.deviation_comments || null,
            decision_reason: deviationNote.reason_decision || null,
            fk_eqms_selection_lk_id: deviationNote.deviation_approval || null
          }
        });

        await this.executeCreateRecord({
          db,
          model: INCOMING_INSPECTION_DEVIATION_NOTE_MODEL,
          data: createData,
          correlationId
        });
      }

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }


  /**
   * Repository method to find initiate inspection unit data by goods inward detail ID
   * @description Retrieves unit-specific inspection data including unit results and spec unit results
   * @function findInitiateInspectionUnitById
   * @param {Object} payload - Criteria payload
   * @param {number} payload.goodsInwardDetailId - Goods inward detail ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Unit inspection details with comprehensive information
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async findInitiateInspectionUnitById(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_INITIATE_INSPECTION_UNIT_BY_ID,
      FETCH
    );
    try {
      const { whereCondition, tenantOrgWhere, baseJoins, inspectionResultsBase } =
        buildCommonFetchStructure(payload);

      const specUnitResultsSelect = buildSpecResultsSelect(
        payload.tenantKey,
        payload.organizationId,
        [
          { fk_eqms_incoming_inspection_spec_criteria_id: 'asc' },
          { unit_number: 'asc' },
          { id: 'asc' }
        ]
      );
      specUnitResultsSelect.select.unit_number = true;
      specUnitResultsSelect.select.serial_number = true;

      const inspectionResultsSelect = {
        ...inspectionResultsBase,
        eqms_incoming_inspection_unit_results: {
          where: tenantOrgWhere,
          select: {
            id: true,
            fk_eqms_verification_result_lk_id: true,
            eqms_verification_result_lk: buildVerificationResultSelect(),
            eqms_incoming_insp_spec_unit_results: specUnitResultsSelect
          }
        }
      };

      const joins = buildGoodsInwardDetailJoins(baseJoins, tenantOrgWhere, inspectionResultsSelect);

      const goodsInwardDetails = await this.executeFetchAllRecord({
        db,
        model: GOODS_INWARD_DETAIL_MODEL,
        data: whereCondition,
        joins,
        correlationId
      });

      this.endLogging(commonLoggerObj, messageObj);
      return goodsInwardDetails;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to find initiate inspection batch data by goods inward detail ID
   * @description Retrieves batch-specific inspection data including batch results and spec batch results
   * @function findInitiateInspectionBatchById
   * @param {Object} payload - Criteria payload
   * @param {number} payload.goodsInwardDetailId - Goods inward detail ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Batch inspection details with comprehensive information
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async findInitiateInspectionBatchById(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_INITIATE_INSPECTION_BATCH_BY_ID,
      FETCH
    );
    try {
      const { whereCondition, tenantOrgWhere, baseJoins, inspectionResultsBase } =
        buildCommonFetchStructure(payload);

      const specBatchResultsSelect = buildSpecResultsSelect(
        payload.tenantKey,
        payload.organizationId,
        [
          { fk_eqms_incoming_inspection_spec_criteria_id: 'asc' },
          { batch_unit_number: 'asc' },
          { id: 'asc' }
        ]
      );
      specBatchResultsSelect.select.batch_unit_number = true;

      const inspectionResultsSelect = {
        ...inspectionResultsBase,
        eqms_verification_result_lk: buildVerificationResultSelect(),
        eqms_incoming_inspection_batch_results: {
          where: tenantOrgWhere,
          select: {
            id: true,
            batch_number: true,
            units_failed_count: true,
            fk_eqms_verification_result_lk_id: true,
            eqms_verification_result_lk: buildVerificationResultSelect(),
            eqms_incoming_insp_spec_batch_results: specBatchResultsSelect
          },
          orderBy: [{ batch_number: 'asc' }]
        }
      };

      const joins = buildGoodsInwardDetailJoins(baseJoins, tenantOrgWhere, inspectionResultsSelect);

      const goodsInwardDetails = await this.executeFetchAllRecord({
        db,
        model: GOODS_INWARD_DETAIL_MODEL,
        data: whereCondition,
        joins,
        correlationId
      });

      this.endLogging(commonLoggerObj, messageObj);
      return goodsInwardDetails;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to find part quantity type slug by part quantity type ID
   * @function findPartQuantityTypeSlugById
   * @param {Object} payload - Criteria payload
   * @param {number} payload.partQuantityTypeId - Part quantity type ID (ref_id)
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Object containing partQuantityTypeId and slug
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async findPartQuantityTypeSlugById(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      FIND_PART_QUANTITY_TYPE_BY_GOODS_INWARD_DETAIL_ID,
      FETCH
    );
    try {
      if (!payload.partQuantityTypeId) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj, {
          partQuantityTypeId: null,
          slug: null
        });
      }

      const partQuantityType = await this.executeFetchRecord({
        db,
        model: 'eqms_part_quantity_type_lk',
        data: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          ref_id: payload.partQuantityTypeId,
          status: ACTIVE
        },
        correlationId
      });

      const result = {
        partQuantityTypeId: payload.partQuantityTypeId,
        slug: partQuantityType?.slug || null
      };

      this.endLogging(commonLoggerObj, messageObj);
      return result;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to upsert unit results (ONE record per inspection - overall result)
   * @function upsertUnitResults
   * @param {Object} payload - Criteria payload
   * @param {number} payload.verificationResultId - Overall verification result ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<number>} Unit result ID
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async upsertUnitResults(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_UNIT_RESULTS,
      UPSERT
    );
    try {
      const currentDateTime = new Date();

      // Validate incomingInspectionResultId is provided
      if (!payload.incomingInspectionResultId) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj, null);
      }

      // Step 1: Get existing unit result (should be only ONE per inspection)
      const existingUnitResult = await this.executeFetchRecord({
        db,
        model: INCOMING_INSPECTION_UNIT_RESULTS_MODEL,
        data: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
          status: ACTIVE
        },
        correlationId
      });

      let unitResultId;

      if (existingUnitResult) {
        // Update existing unit result
        // Note: eqms_incoming_inspection_unit_results has only ONE record per inspection
        // Use updateRecord (not updateManyRecord) for single record updates
        const whereCondition = this.buildWhereConditionWithId(
          existingUnitResult.id,
          payload.tenantKey,
          payload.organizationId
        );

        const updateData = {
          fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
          fk_eqms_verification_result_lk_id: payload.verificationResultId || null,
          status: ACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        await this.executeUpdateRecord({
          db,
          model: INCOMING_INSPECTION_UNIT_RESULTS_MODEL,
          updateData,
          whereCondition,
          updatedBy: payload.updatedBy,
          currentDateTime,
          correlationId
        });

        unitResultId = existingUnitResult.id;
      } else {
        // Create new unit result (only ONE per inspection)
        // Validate that incomingInspectionResultId exists before creating
        const createData = this.buildBaseCreateData({
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          currentDateTime,
          createdBy: payload.createdBy,
          additionalData: {
            fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
            fk_eqms_verification_result_lk_id: payload.verificationResultId || null
          }
        });

        const result = await this.executeCreateRecord({
          db,
          model: INCOMING_INSPECTION_UNIT_RESULTS_MODEL,
          data: createData,
          correlationId
        });

        unitResultId = result[ZERO].id;
      }

      this.endLogging(commonLoggerObj, messageObj);
      return unitResultId;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to find existing batch results
   * @description Fetches existing batch results for a given inspection result ID
   * @function findExistingBatchResults
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.incomingInspectionResultId - Incoming inspection result ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array>} Array of existing batch results
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async findExistingBatchResults(payload, correlationId, db) {
    return await this.executeFetchAllRecord({
      db,
      model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
      data: {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
        status: ACTIVE
      },
      joins: {
        select: {
          id: true,
          batch_number: true
        }
      },
      correlationId
    });
  }

  /**
   * Repository method to delete spec batch results by batch result IDs
   * @description Deletes spec batch results that reference the given batch result IDs
   * @function deleteSpecBatchResultsByBatchResultIds
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {Array<number>} payload.batchResultIds - Array of batch result IDs
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async deleteSpecBatchResultsByBatchResultIds(payload, correlationId, db) {
    const deleteSpecCondition = {
      eqms_tenant_key: payload.tenantKey,
      fk_eqms_organization_id: payload.organizationId,
      fk_eqms_incoming_inspection_batch_results_id: {
        in: payload.batchResultIds
      }
    };

    await this.baseDataAccessLayer.mainTableDelete({
      prisma: db,
      model: INCOMING_INSP_SPEC_BATCH_RESULTS_MODEL,
      condition: deleteSpecCondition,
      correlationId,
      moduleName: MODULE_NAME
    });
  }

  /**
   * Repository method to delete batch results by inspection result ID
   * @description Deletes batch results for a given inspection result ID
   * @function deleteBatchResultsByInspectionResultId
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.incomingInspectionResultId - Incoming inspection result ID
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async deleteBatchResultsByInspectionResultId(payload, correlationId, db) {
    const deleteCondition = {
      eqms_tenant_key: payload.tenantKey,
      fk_eqms_organization_id: payload.organizationId,
      fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId
    };

    await this.baseDataAccessLayer.mainTableDelete({
      prisma: db,
      model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
      condition: deleteCondition,
      correlationId,
      moduleName: MODULE_NAME
    });
  }

  /**
   * Repository method to create batch results
   * @description Creates batch results and returns map of batch numbers to batch result IDs
   * @function createBatchResults
   * @param {Object} payload - Criteria payload
   * @param {Array<Object>} payload.batchResultsData - Array of prepared batch result data objects
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Map of batch numbers to batch result IDs
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async createBatchResults(payload, correlationId, db) {
    const batchResultMap = {};

    if (payload.batchResultsData && payload.batchResultsData.length > 0) {
      const insertedBatchResults = await this.executeCreateRecord({
        db,
        model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
        data: payload.batchResultsData,
        correlationId
      });

      // Create map of batch numbers to batch result IDs
      for (let i = 0; i < insertedBatchResults.length; i++) {
        const batchResult = insertedBatchResults[i];
        const batchNumber = payload.batchResultsData[i].batch_number;
        batchResultMap[batchNumber] = batchResult.id;
      }
    }

    return batchResultMap;
  }

  /**
   * Repository method to upsert batch results
   * @description Handles upsert operation for batch results table (eqms_incoming_inspection_batch_results).
   * Business logic is handled in service layer. This method orchestrates data access operations.
   * @function upsertBatchResults
   * @param {Object} payload - Criteria payload with prepared batch results data
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Map of batch numbers to batch result IDs
   * @author Aravind Sekar
   * @created 15-10-2025
   * @updated 2025-11-13
   * @classification Confidential
   */
  async upsertBatchResults(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_BATCH_RESULTS,
      UPSERT
    );
    try {
      // Business logic (replace all strategy, deletion orchestration, data transformation)
      // is now handled in service layer. This method just creates the batch results.

      const batchResultMap = await this.createBatchResults(
        { batchResultsData: payload.batchResultsData },
        correlationId,
        db
      );

      this.endLogging(commonLoggerObj, messageObj);
      return batchResultMap;
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to upsert specification unit results
   * @description Handles upsert operation for spec unit results table (eqms_incoming_insp_spec_unit_results).
   * Business Logic:
   * - Checks if spec unit results exist for the given unit result ID
   * - If records exist: Uses updateManyRecord (deletes existing and creates new with version tracking)
   * - If records don't exist: Uses createRecord (creates new records)
   * Note: eqms_incoming_inspection_unit_results has only ONE record per inspection,
   * so update is sufficient for that table (handled in upsertUnitResults method)
   * @function upsertSpecUnitResults
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.incomingInspectionResultId - Incoming inspection result ID
   * @param {Array} payload.specUnitResults - Array of spec unit result objects
   * @param {number} payload.specUnitResults[].unitResultId - Unit result ID
   * @param {number} payload.specUnitResults[].specificationCriteriaId - Specification criteria ID
   * @param {string} payload.specUnitResults[].serialNumber - Serial number (optional)
   * @param {string} payload.specUnitResults[].unitNumber - Unit number (optional)
   * @param {string} payload.specUnitResults[].testObservation - Test observation (optional)
   * @param {number} payload.specUnitResults[].verificationResultId - Verification result ID (optional)
   * @param {number} payload.createdBy - User ID who created the record
   * @param {number} payload.updatedBy - User ID who updated the record
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async upsertSpecUnitResults(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_SPEC_UNIT_RESULTS,
      UPSERT
    );
    try {
      // Early return if no spec unit results in payload
      if (!payload.specUnitResults || payload.specUnitResults.length === 0) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      const currentDateTime = new Date();

      // Step 1: Get unit result ID for this inspection
      // Note: eqms_incoming_inspection_unit_results has only ONE record per inspection
      const unitResult = await this.fetchAndValidateUnitResult({
        db,
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        correlationId
      });

      // Early return if no unit result found
      if (!unitResult) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      // Step 2: Check if existing spec unit results exist for this unit result ID
      // This check determines whether to use updateManyRecord or createRecord
      const existingSpecUnitResults = await this.fetchSpecUnitResultsByUnitResultId({
        db,
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        unitResultId: unitResult.id,
        correlationId,
        selectFields: { id: true }
      });

      // Step 3: Prepare spec unit results data from payload
      const specUnitResultsData = payload.specUnitResults.map(specResult =>
        this.buildBaseCreateData({
          tenantKey: payload.tenantKey,
          organizationId: payload.organizationId,
          currentDateTime,
          createdBy: payload.createdBy,
          additionalData: {
            fk_eqms_incoming_inspection_unit_results_id: specResult.unitResultId,
            fk_eqms_incoming_inspection_spec_criteria_id: specResult.specificationCriteriaId,
            serial_number: specResult.serialNumber || null,
            unit_number: specResult.unitNumber || null,
            test_observation: specResult.testObservation || null,
            fk_eqms_verification_result_lk_id: specResult.verificationResultId || null
          }
        })
      );

      // Step 4: Upsert logic based on existing records
      if (existingSpecUnitResults && existingSpecUnitResults.length > 0) {
        // Records exist: Use updateManyRecord to delete existing and create new ones
        // This maintains proper version tracking in history table
        const updateCondition = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_incoming_inspection_unit_results_id: unitResult.id
        };

        await this.updateManyRecord({
          prisma: db,
          model: INCOMING_INSP_SPEC_UNIT_RESULTS_MODEL,
          data: specUnitResultsData,
          condition: updateCondition,
          modifiedBy: payload.updatedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME
        });
      } else {
        // No existing records: Use createRecord to insert new records
        await this.executeCreateRecord({
          db,
          model: INCOMING_INSP_SPEC_UNIT_RESULTS_MODEL,
          data: specUnitResultsData,
          correlationId
        });
      }

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to upsert specification batch results
   * @function upsertSpecBatchResults
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async upsertSpecBatchResults(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      UPSERT_SPEC_BATCH_RESULTS,
      UPSERT
    );
    try {
      if (!payload.specBatchResults || payload.specBatchResults.length === 0) {
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      const currentDateTime = new Date();

      // Step 1: Get batch result IDs for this inspection
      const batchResults = await this.fetchBatchResultsByInspectionResultId({
        db,
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        correlationId,
        selectFields: { id: true, batch_number: true }
      });

      if (!batchResults || batchResults.length === 0) {
        // No batch results found, nothing to do
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      const batchResultIds = batchResults.map(br => br.id);

      // Step 2: Delete all spec batch results for these batch results
      if (batchResultIds.length > 0) {
        const deleteSpecCondition = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_incoming_inspection_batch_results_id: {
            in: batchResultIds
          }
        };

        await this.baseDataAccessLayer.mainTableDelete({
          prisma: db,
          model: INCOMING_INSP_SPEC_BATCH_RESULTS_MODEL,
          condition: deleteSpecCondition,
          correlationId,
          moduleName: MODULE_NAME
        });
      }

      // Step 3: Delete all batch results for this inspection
      const deleteBatchCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId
      };

      await this.baseDataAccessLayer.mainTableDelete({
        prisma: db,
        model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
        condition: deleteBatchCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      // Step 4: Prepare new batch results and spec batch results from payload
      const newBatchResults = [];
      const newSpecBatchResults = [];
      const batchNumberToIdMap = {};

      // Group spec results by batch number to create batch results
      const batchDataMap = {};
      for (const specResult of payload.specBatchResults) {
        const batchNumber = specResult.batchNumber;
        if (!batchDataMap[batchNumber]) {
          batchDataMap[batchNumber] = {
            batchNumber,
            specResults: []
          };
        }
        batchDataMap[batchNumber].specResults.push(specResult);
      }

      // Create batch results (will get IDs after insert)
      let tempBatchId = 0;
      for (const batchNumber of Object.keys(batchDataMap)) {
        tempBatchId--;
        batchNumberToIdMap[batchNumber] = tempBatchId; // Temporary ID for mapping
        newBatchResults.push(
          this.buildBaseCreateData({
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            currentDateTime,
            createdBy: payload.createdBy,
            additionalData: {
              fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
              batch_number: batchNumber,
              // Use nullish coalescing to preserve 0 value (0 means no units failed)
              units_failed_count: payload.batchResults[batchNumber]?.unitsFailedCount ?? null,
              fk_eqms_verification_result_lk_id:
                payload.batchResults[batchNumber]?.verificationResultId || null
            }
          })
        );
      }

      // Step 5: Insert new batch results
      if (newBatchResults.length > 0) {
        const insertedBatchResults = await this.executeCreateRecord({
          db,
          model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
          data: newBatchResults,
          correlationId
        });

        // Create map of batch numbers to actual batch result IDs
        const actualBatchIdMap = {};
        for (let i = 0; i < insertedBatchResults.length; i++) {
          const batchResult = insertedBatchResults[i];
          const batchNumber = newBatchResults[i].batch_number;
          actualBatchIdMap[batchNumber] = batchResult.id;
        }

        // Step 6: Prepare spec batch results with actual batch result IDs
        for (const specResult of payload.specBatchResults) {
          const actualBatchResultId = actualBatchIdMap[specResult.batchNumber];
          newSpecBatchResults.push(
            this.buildBaseCreateData({
              tenantKey: payload.tenantKey,
              organizationId: payload.organizationId,
              currentDateTime,
              createdBy: payload.createdBy,
              additionalData: {
                fk_eqms_incoming_inspection_batch_results_id: actualBatchResultId,
                fk_eqms_incoming_inspection_spec_criteria_id: specResult.specificationCriteriaId,
                batch_unit_number: specResult.batchUnitNumber || null,
                test_observation: specResult.testObservation || null,
                fk_eqms_verification_result_lk_id: specResult.verificationResultId || null
              }
            })
          );
        }

        // Step 7: Insert new spec batch results
        if (newSpecBatchResults.length > 0) {
          await this.executeCreateRecord({
            db,
            model: INCOMING_INSP_SPEC_BATCH_RESULTS_MODEL,
            data: newSpecBatchResults,
            correlationId
          });
        }
      }

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to inactive spec unit results not in payload (based on serial numbers)
   * @description Inactivates spec unit results that don't have matching serial numbers from payload
   * @function inactiveUnitResultsNotInPayload
   * @param {Object} payload - Criteria payload
   * @param {Array} payload.serialNumbers - Array of serial numbers from payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  async inactiveUnitResultsNotInPayload(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      INACTIVE_UNIT_RESULTS_NOT_IN_PAYLOAD,
      UPDATE
    );
    try {
      const serialNumbers = payload.serialNumbers || [];

      // Step 1: Get the unit result ID for this inspection (should be only ONE)
      const unitResult = await this.fetchAndValidateUnitResult({
        db,
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        incomingInspectionResultId: payload.incomingInspectionResultId,
        correlationId
      });

      if (!unitResult) {
        // No unit result found, nothing to inactive
        return this.earlyReturnWithLogging(commonLoggerObj, messageObj);
      }

      // Step 2: Get all active spec unit results for this unit result
      const existingSpecUnitResults = await this.fetchSpecUnitResultsByUnitResultId({
        db,
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        unitResultId: unitResult.id,
        correlationId,
        selectFields: { id: true, serial_number: true }
      });

      // Step 3: Find spec unit results that don't have matching serial numbers in payload
      const specUnitResultIdsToInactive = [];
      for (const specResult of existingSpecUnitResults) {
        // If serial_number is not in payload, mark for inactivation
        if (!specResult.serial_number || !serialNumbers.includes(specResult.serial_number)) {
          specUnitResultIdsToInactive.push(specResult.id);
        }
      }

      // Step 4: Inactive spec unit results not in payload
      if (specUnitResultIdsToInactive.length > 0) {
        const whereCondition = {
          id: { in: specUnitResultIdsToInactive },
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        };

        const currentDateTime = new Date();
        const updateData = {
          status: INACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        await this.executeUpdateRecord({
          db,
          model: INCOMING_INSP_SPEC_UNIT_RESULTS_MODEL,
          updateData,
          whereCondition,
          updatedBy: payload.updatedBy,
          currentDateTime,
          correlationId
        });
      }

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }

  /**
   * Repository method to update batch results status by IDs
   * @description Updates status of batch results for given IDs
   * @function updateBatchResultsStatusByIds
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {Array<number>} payload.batchResultIds - Array of batch result IDs to update
   * @param {number} payload.updatedBy - User ID updating the records
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async updateBatchResultsStatusByIds(payload, correlationId, db) {
    if (!payload.batchResultIds || payload.batchResultIds.length === 0) {
      return;
    }

    const whereCondition = {
      id: { in: payload.batchResultIds },
      eqms_tenant_key: payload.tenantKey,
      fk_eqms_organization_id: payload.organizationId
    };

    const currentDateTime = new Date();
    const updateData = {
      status: INACTIVE,
      modified_date: currentDateTime,
      modified_by: payload.updatedBy
    };

    await this.executeUpdateRecord({
      db,
      model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
      updateData,
      whereCondition,
      updatedBy: payload.updatedBy,
      currentDateTime,
      correlationId
    });
  }

  /**
   * Repository method to update all batch results status by inspection result ID
   * @description Updates status of all active batch results for a given inspection result ID
   * @function updateAllBatchResultsStatusByInspectionResultId
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.incomingInspectionResultId - Incoming inspection result ID
   * @param {number} payload.updatedBy - User ID updating the records
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Assistant
   * @created 2025-11-13
   * @classification Confidential
   */
  async updateAllBatchResultsStatusByInspectionResultId(payload, correlationId, db) {
    const whereCondition = {
      eqms_tenant_key: payload.tenantKey,
      fk_eqms_organization_id: payload.organizationId,
      fk_eqms_incoming_inspection_results_id: payload.incomingInspectionResultId,
      status: ACTIVE
    };

    const currentDateTime = new Date();
    const updateData = {
      status: INACTIVE,
      modified_date: currentDateTime,
      modified_by: payload.updatedBy
    };

    await this.executeUpdateRecord({
      db,
      model: INCOMING_INSPECTION_BATCH_RESULTS_MODEL,
      updateData,
      whereCondition,
      updatedBy: payload.updatedBy,
      currentDateTime,
      correlationId
    });
  }

  /**
   * Repository method to inactive batch results not in payload
   * @description Business logic is handled in service layer.
   * This method orchestrates data access operations.
   * @function inactiveBatchResultsNotInPayload
   * @param {Object} payload - Criteria payload with prepared batch result IDs
   * @param {Array<number>} payload.batchResultIdsToInactive - Array of batch result IDs
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @updated 2025-11-13
   * @classification Confidential
   */
  async inactiveBatchResultsNotInPayload(payload, correlationId, db) {
    const { commonLoggerObj, messageObj } = this.initializeLogger(
      correlationId,
      INACTIVE_BATCH_RESULTS_NOT_IN_PAYLOAD,
      UPDATE
    );
    try {
      // Business logic (determining which batch results to inactivate)
      // is now handled in service layer.
      // This method just updates the batch results with the provided IDs.

      if (payload.batchResultIdsToInactive && payload.batchResultIdsToInactive.length > 0) {
        await this.updateBatchResultsStatusByIds(
          {
            tenantKey: payload.tenantKey,
            organizationId: payload.organizationId,
            batchResultIds: payload.batchResultIdsToInactive,
            updatedBy: payload.updatedBy
          },
          correlationId,
          db
        );
      }

      this.endLogging(commonLoggerObj, messageObj);
    } catch (error) {
      this.handleError(commonLoggerObj, error);
    }
  }
}

export default new InitiateInspectionRepository();
