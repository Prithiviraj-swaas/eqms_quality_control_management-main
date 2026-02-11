/**
 * File Name: test-procedure-inspection-repository.js
 * Description: Repository layer for Test Procedure Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-15
 * Classification: Confidential
 */

import BaseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  createCommonLoggerObj,
  createLogMessageObj
} from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import inspectionSpecificationConstants from '../constants/inspection-specification-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import commonConstants from '../constants/common-constants.js';
import {
  HardwareTestProcedureInspectionResponseDTO,
  SoftwareTestProcedureInspectionResponseDTO
} from '../DTOs/inspection-specification-dto.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_PART_LK_ID_BY_GOODS_INWARD_DETAIL_ID,
    FIND_HARDWARE_TEST_PROCEDURE_INSPECTION,
    FIND_SOFTWARE_TEST_PROCEDURE_INSPECTION
  },
  MODELS: {
    GOODS_INWARD_DETAIL_MODEL,
    HARDWARE_TEST_PROCEDURE_SPEC_MODEL,
    SOFTWARE_TEST_PROCEDURE_SPEC_MODEL
  }
} = inspectionSpecificationConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  MODULE_TYPE: { REPO },
  STATUS_VALUE: { ACTIVE },
  INDEXES: { ZERO }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class InspectionSpecificationRepository extends BaseRepository {
  /**
   * Repository method to find part lookup ID by goods inward detail ID
   * @function findPartLkIdByGoodsInwardDetailId
   * @param {Object} payload - Criteria payload
   * @param {number} payload.goodsInwardDetailId - Goods inward detail ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<number>} Part lookup ID
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async findPartLkIdByGoodsInwardDetailId(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_PART_LK_ID_BY_GOODS_INWARD_DETAIL_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const joins = {
        select: {
          eqms_sanity_check_inspection: {
            select: {
              eqms_purchase_order_part_detail: {
                select: {
                  fk_eqms_part_lk_id: true
                }
              }
            }
          }
        }
      };
      const goodsInwardDetails = await this.fetchAllRecord({
        prisma: db,
        model: GOODS_INWARD_DETAIL_MODEL,
        data: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          id: payload.goodsInwardDetailId,
          status: ACTIVE
        },
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return goodsInwardDetails?.[ZERO]?.eqms_sanity_check_inspection
        ?.eqms_purchase_order_part_detail?.fk_eqms_part_lk_id;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  /**
   * Repository method to find inspection specification details
   * @function findHardwareTestProcedureInspection
   * @param {Object} payload - Criteria payload
   * @param {number} payload.partLkId - Part lookup ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Inspection specification details
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async findHardwareTestProcedureInspection(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_HARDWARE_TEST_PROCEDURE_INSPECTION,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Fetch hardware specs
      const hardwareSpecWhere = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_part_lk_id: payload.partLkId,
        status: ACTIVE
      };

      const hardwareSpecJoins = {
        select: {
          id: true,
          hardware_description: true,
          hardware_type: true,
          ideal_value: true,
          tolerance_min_value: true,
          tolerance_max_value: true,
          unit: true,
          status: true,
          eqms_incoming_inspection_hardware_result: {
            select: {
              id: true,
              eqms_verification_result_lk: {
                where: {
                  status: ACTIVE
                },
                select: {
                  ref_id: true,
                  verification_result: true,
                  slug: true
                }
              }
            }
          }
        }
      };

      const hardwareSpecRecords = await this.fetchAllRecord({
        prisma: db,
        model: HARDWARE_TEST_PROCEDURE_SPEC_MODEL,
        data: hardwareSpecWhere,
        joins: hardwareSpecJoins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const hardwareSpecResponse =
        HardwareTestProcedureInspectionResponseDTO.getHardwareTestProcedureInspectionResponseDTO(
          hardwareSpecRecords
        );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return hardwareSpecResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Repository method to find software test procedure inspection details
   * @function findSoftwareTestProcedureInspection
   * @param {Object} payload - Criteria payload
   * @param {number} payload.partLkId - Part lookup ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Software test procedure inspection details
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async findSoftwareTestProcedureInspection(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_SOFTWARE_TEST_PROCEDURE_INSPECTION,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const softwareSpecWhere = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_part_lk_id: payload.partLkId,
        status: ACTIVE
      };
      const softwareSpecJoins = {
        select: {
          id: true,
          unit_test_case_description: true,
          expected_output: true,
          status: true,
          eqms_incoming_inspection_software_result: {
            select: {
              id: true,
              actual_output: true,
              fk_eqms_verification_result_lk_id: true,
              eqms_verification_result_lk: {
                where: {
                  status: ACTIVE
                },
                select: {
                  ref_id: true,
                  verification_result: true,
                  slug: true
                }
              }
            }
          }
        }
      };
      const softwareSpecRecords = await this.fetchAllRecord({
        prisma: db,
        model: SOFTWARE_TEST_PROCEDURE_SPEC_MODEL,
        data: softwareSpecWhere,
        joins: softwareSpecJoins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const softwareSpecResponse =
        SoftwareTestProcedureInspectionResponseDTO.getSoftwareTestProcedureInspectionResponseDTO(
          softwareSpecRecords
        );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return softwareSpecResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new InspectionSpecificationRepository();
