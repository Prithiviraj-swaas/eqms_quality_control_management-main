/**
 * File Name: record-generation-repository.js
 * Description: Repository layer for Record Generation module
 * Author: Auto-generated
 * Created Date: 2025-12-08
 * Classification: Confidential
 */

import BaseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import recordGenerationConstants from '../constants/record-generation-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: { FIND_INCOMING_INSPECTION_VARIABLES },
  MODELS: { INCOMING_INSPECTION_RESULTS_MODEL }
} = recordGenerationConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  MODULE_TYPE: { REPO },
  STATUS_VALUE: { ACTIVE }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class RecordGenerationRepository extends BaseRepository {
  /**
   * Repository method to find incoming inspection variables
   * @description Retrieves complete inspection data starting from eqms_incoming_inspection_results
   * @function findIncomingInspectionVariables
   * @param {Object} payload - Criteria payload
   * @param {number} payload.incomingInspectionResultsId - Incoming inspection results ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Inspection details with both unit and batch data
   * @author Auto-generated
   * @created 2025-12-08
   * @classification Confidential
   */
  async findIncomingInspectionVariables(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_INCOMING_INSPECTION_VARIABLES,
      MODULE_NAME,
      INFO
    );
    const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);

    try {
      const tenantOrgWhere = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        status: ACTIVE
      };

      // Base condition: Start from eqms_incoming_inspection_results
      const whereCondition = {
        id: payload.incomingInspectionResultsId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        status: ACTIVE
      };

      // Build joins starting from eqms_incoming_inspection_results
      const joins = {
        select: {
          id: true,
          inspection_quantity: true,
          batch_recieved: true,
          units_per_batch: true,
          units_to_be_tested_per_batch: true,
          fk_eqms_organization_employee_id: true,
          fk_eqms_verification_result_lk_id: true,
          rejection_per_batch: true,
          eqms_verification_result_lk: {
            select: {
              verification_result: true
            }
          },
          eqms_incoming_inspection_part_details: {
            where: tenantOrgWhere,
            select: {
              eqms_goods_inward_detail: {
                where: tenantOrgWhere,
                select: {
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
                              part_description: true,
                              type: true,
                              aql: true,
                              drawing_number: true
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
          eqms_incoming_inspection_batch_results: {
            where: tenantOrgWhere,
            select: {
              batch_number: true,
              eqms_incoming_insp_spec_batch_results: {
                where: tenantOrgWhere,
                select: {
                  fk_eqms_incoming_inspection_spec_criteria_id: true,
                  batch_unit_number: true,
                  eqms_verification_result_lk: {
                    select: {
                      slug: true
                    }
                  },
                  eqms_incoming_inspection_spec_criteria: {
                    where: tenantOrgWhere,
                    select: {
                      specification_title: true
                    }
                  }
                },
                orderBy: [
                  { fk_eqms_incoming_inspection_spec_criteria_id: 'asc' },
                  { batch_unit_number: 'asc' }
                ]
              }
            },
            orderBy: [{ batch_number: 'asc' }]
          }
        }
      };

      const inspectionResults = await this.fetchAllRecord({
        prisma: db,
        model: INCOMING_INSPECTION_RESULTS_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return inspectionResults;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new RecordGenerationRepository();
