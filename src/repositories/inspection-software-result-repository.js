/**
 * File Name: inspection-software-result-repository.js
 * Description: Repository layer for Inspection Software Result module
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
import inspectionSoftwareResultConstants from '../constants/inspection-software-result-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import commonConstants from '../constants/common-constants.js';
import { InspectionSoftwareResultByIdResponseDTO } from '../DTOs/inspection-software-result-dto.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    UPSERT_INSPECTION_SOFTWARE_RESULT,
    FIND_INSPECTION_SOFTWARE_RESULT_BY_ID,
    INSERT_INSPECTION_SOFTWARE_SUPPORTING_FILES,
    UPDATE_INSPECTION_SOFTWARE_SUPPORTING_FILES_STATUS
  },
  MODELS: {
    SOFTWARE_RESULT_MODEL,
    SOFTWARE_RESULT_SUPPORTING_FILES_MODEL
  }
} = inspectionSoftwareResultConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { UPSERT, FETCH, UPDATE, INSERT }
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

class InspectionSoftwareResultRepository extends BaseRepository {
  /**
   * Repository method to upsert software result
   * @function upsertInspectionSoftwareResult
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Created/updated inspection software result
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async upsertInspectionSoftwareResult(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPSERT_INSPECTION_SOFTWARE_RESULT,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      let softwareRecord;

      if (
        payload.inspectionSoftwareResultId &&
        payload.inspectionSoftwareResultId !== ''
      ) {
        // Update existing record
        const whereCondition = {
          id: payload.inspectionSoftwareResultId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        };

        const updateData = {
          fk_eqms_software_test_procedure_spec_id:
            payload.softwareTestProcedureSpecId,
          actual_output: payload.actualOutput,
          fk_eqms_verification_result_lk_id: payload.resultId,
          status: ACTIVE,
          modified_date: currentDateTime,
          modified_by: payload.updatedBy
        };

        await this.updateRecord({
          prisma: db,
          model: SOFTWARE_RESULT_MODEL,
          data: updateData,
          condition: whereCondition,
          modifiedBy: payload.updatedBy,
          modifiedDate: currentDateTime,
          correlationId,
          moduleName: MODULE_NAME,
          useTransaction: false
        });
        softwareRecord = payload.inspectionSoftwareResultId;
      } else {
        // Create new record
        const createData = {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          fk_eqms_incoming_inspection_part_details_id:
            payload.incomingInspectionPartDetailsId,
          fk_eqms_software_test_procedure_spec_id:
            payload.softwareTestProcedureSpecId,
          actual_output: payload.actualOutput,
          fk_eqms_verification_result_lk_id: payload.resultId,
          status: ACTIVE,
          created_date: currentDateTime,
          created_by: payload.createdBy
        };

        const result = await this.createRecord({
          prisma: db,
          model: SOFTWARE_RESULT_MODEL,
          data: [createData],
          latestVersion: BASE_VERSION,
          correlationId,
          moduleName: MODULE_NAME
        });

        softwareRecord = result[ZERO]?.id;
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return softwareRecord;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Repository method to insert software supporting files
   * @function insertInspectionSoftwareSupportingFiles
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array>} Created supporting file records
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async insertInspectionSoftwareSupportingFiles(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      INSERT_INSPECTION_SOFTWARE_SUPPORTING_FILES,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const currentDateTime = new Date();
      const softwareFileData = payload.documentUpload.map((document) => ({
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_incoming_inspection_software_result_id:
          payload.softwareResultId,
        fk_eqms_file_id: document.asset_id,
        status: ACTIVE,
        created_date: currentDateTime,
        created_by: payload.createdBy
      }));

      const result = await this.createRecord({
        prisma: db,
        model: SOFTWARE_RESULT_SUPPORTING_FILES_MODEL,
        data: softwareFileData,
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
   * Repository method to update inspection software result supporting files status to inactive
   * @function updateInspectionSoftwareSupportingFilesStatus
   * @param {Object} payload - Criteria payload
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<void>}
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async updateInspectionSoftwareSupportingFilesStatus(
    payload,
    correlationId,
    db
  ) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      UPDATE_INSPECTION_SOFTWARE_SUPPORTING_FILES_STATUS,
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
        fk_eqms_file_id: { in: payload.deleteFiles },
        fk_eqms_incoming_inspection_software_result_id: payload.softwareResultId
      };

      const updateData = {
        status: INACTIVE,
        modified_date: currentDateTime,
        modified_by: payload.updatedBy
      };

      await this.updateRecord({
        prisma: db,
        model: SOFTWARE_RESULT_SUPPORTING_FILES_MODEL,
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
   * Repository method to find inspection software result by ID
   * @function findInspectionSoftwareResultById
   * @param {Object} payload - Criteria payload
   * @param {number} payload.inspectionSoftwareResultId - Inspection software result ID
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Object>} Inspection software result record
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  async findInspectionSoftwareResultById(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_INSPECTION_SOFTWARE_RESULT_BY_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const whereCondition = {
        id: payload.inspectionSoftwareResultId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };
      const joins = {
        select: {
          id: true,
          fk_eqms_software_test_procedure_spec_id: true,
          actual_output: true,
          fk_eqms_verification_result_lk_id: true,
          eqms_incoming_insp_software_result_supporting_files: {
            where: {
              status: ACTIVE
            },
            select: {
              fk_eqms_file_id: true
            }
          }
        }
      };
      const inspectionSoftwareResult = await this.fetchAllRecord({
        prisma: db,
        model: SOFTWARE_RESULT_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const inspectionSoftwareResponse =
        InspectionSoftwareResultByIdResponseDTO.getInspectionSoftwareByIdResponseDTO(
          inspectionSoftwareResult
        );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return inspectionSoftwareResponse;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new InspectionSoftwareResultRepository();
