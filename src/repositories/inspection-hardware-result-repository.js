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
import inspectionHardwareResultConstants from '../constants/inspection-hardware-result-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import commonConstants from '../constants/common-constants.js';
import { InspectionHardwareResultByIdResponseDTO } from '../DTOs/inspection-hardware-result-dto.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    UPSERT_INSPECTION_HARDWARE_RESULT,
    INSERT_INSPECTION_HARDWARE_SUPPORTING_FILES,
    UPDATE_INSPECTION_HARDWARE_SUPPORTING_FILES_STATUS,
    FIND_INSPECTION_HARDWARE_RESULT_BY_ID
  },
  MODELS: {
    HARDWARE_RESULT_MODEL,
    HARDWARE_RESULT_SUPPORTING_FILES_MODEL,
  }
} = inspectionHardwareResultConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT, INSERT, UPDATE }
  },
  MODULE_TYPE: { REPO },
  STATUS_VALUE: { ACTIVE, INACTIVE },
  INDEXES: { ZERO },
  DB_CONSTANTS: { BASE_VERSION }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class InspectionHardwareResultRepository extends BaseRepository {
  /**
   * Repository method to upsert hardware result
   * @function upsertInspectionHardwareResult
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Created/updated hardware result
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async upsertInspectionHardwareResult(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPSERT_INSPECTION_HARDWARE_RESULT,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      let inspectionHardwareResultId;

      if (
        payload.inspectionHardwareResultId &&
        payload.inspectionHardwareResultId !== ''
      ) {
        // Update existing record
        const whereCondition = {
          id: payload.inspectionHardwareResultId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        };

        const updateData = {
          fk_eqms_hardware_test_procedure_spec_id:
            payload.hardwareTestProcedureSpecId,
          fk_eqms_incoming_inspection_part_details_id:
            payload.incomingInspectionPartDetailsId,
          reading_monitored: payload.readingMonitor,
          cause_stages: payload.causeStage,
          fk_eqms_failure_type_lk_id: payload.failureTypeId,
          fk_eqms_verification_result_lk_id: payload.resultId,
          status: ACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        await this.updateRecord({
          prisma: db,
          model: HARDWARE_RESULT_MODEL,
          data: updateData,
          condition: whereCondition,
          modifiedBy: payload.updatedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME,
          useTransaction: false
        });
        inspectionHardwareResultId = payload.inspectionHardwareResultId;
      } else {
        // Create new record
        const createData = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_incoming_inspection_part_details_id:
            payload.incomingInspectionPartDetailsId,
          fk_eqms_hardware_test_procedure_spec_id:
            payload.hardwareTestProcedureSpecId,
          reading_monitored: payload.readingMonitor,
          cause_stages: payload.causeStage,
          fk_eqms_failure_type_lk_id: payload.failureTypeId,
          fk_eqms_verification_result_lk_id: payload.resultId,
          status: ACTIVE,
          created_date: currentDateTime
        };

        const result = await this.createRecord({
          prisma: db,
          model: HARDWARE_RESULT_MODEL,
          data: [createData],
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });

        inspectionHardwareResultId = result[ZERO]?.id;
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return inspectionHardwareResultId;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Repository method to insert hardware supporting files
   * @function insertInspectionHardwareSupportingFiles
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array>} Created supporting file records
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async insertInspectionHardwareSupportingFiles(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      INSERT_INSPECTION_HARDWARE_SUPPORTING_FILES,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      const hardwareFileData = payload.documentUpload.map((document) => ({
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_incoming_inspection_hardware_result_id:
          payload.hardwareResultId,
        fk_eqms_file_id: document.asset_id,
        status: ACTIVE,
        created_date: currentDateTime,
        created_by: payload.createdBy
      }));

      const result = await this.createRecord({
        prisma: db,
        model: HARDWARE_RESULT_SUPPORTING_FILES_MODEL,
        data: hardwareFileData,
        latestVersion: BASE_VERSION,
        correlationId,
        moduleName: MODULE_NAME
      });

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
  }

  /**
   * Repository method to update inspection hardware supporting files status to inactive
   * @function updateInspectionHardwareSupportingFilesStatus
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async updateInspectionHardwareSupportingFilesStatus(
    payload,
    correlationId,
    db
  ) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPDATE_INSPECTION_HARDWARE_SUPPORTING_FILES_STATUS,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: UPDATE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_file_id: { in: payload.fileIds },
        fk_eqms_incoming_inspection_hardware_result_id:
          payload.inspectionHardwareResultId
      };

      const updateData = {
        status: INACTIVE,
        modified_date: currentDateTime,
        modified_by: payload.updatedBy
      };

      await this.updateRecord({
        prisma: db,
        model: HARDWARE_RESULT_SUPPORTING_FILES_MODEL,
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
  }

  /**
   * Repository method to find hardware result by ID
   * @function findInspectionHardwareResultById
   * @param {Object} payload - Criteria payload
   * @param {number} payload.inspectionHardwareResultId - Inspection hardware result ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Hardware result record
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async findInspectionHardwareResultById(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_INSPECTION_HARDWARE_RESULT_BY_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        id: payload.inspectionHardwareResultId
      };
      const joins = {
        select: {
          id: true,
          fk_eqms_hardware_test_procedure_spec_id: true,
          fk_eqms_incoming_inspection_part_details_id: true,
          reading_monitored: true,
          cause_stages: true,
          fk_eqms_failure_type_lk_id: true,
          fk_eqms_verification_result_lk_id: true,
          eqms_incoming_insp_hardware_result_supporting_files: {
            where: {
              status: ACTIVE
            },
            select: {
              fk_eqms_file_id: true
            }
          }
        }
      };
      const inspectionHardwareResults = await this.fetchAllRecord({
        prisma: db,
        model: HARDWARE_RESULT_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const inpectionHardwareResponse =
        InspectionHardwareResultByIdResponseDTO.getInspectionHardwareResultByIdResponseDTO(
          inspectionHardwareResults
        );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return inpectionHardwareResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new InspectionHardwareResultRepository();
