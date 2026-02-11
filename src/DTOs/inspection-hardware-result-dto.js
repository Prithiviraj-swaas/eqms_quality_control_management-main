/**
 * @description Data Transfer Objects for Inspection Hardware Result module
 * @file inspection-hardware-result-dto.js
 * Description: Data Transfer Objects for Test Procedure Inspection module
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';
import commonConstants from '../constants/common-constants.js';

const {
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Request Data Transfer Object for Test Procedure Inspection
 * Transforms incoming request data into a standardized format
 * @class
 */
export class InspectionHardwareResultRequestDTO {
  /**
   * Constructor for InspectionHardwareResultRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.goodsInwardDetailId = data.goods_inward_detail_id;
    this.incomingInspectionHardwareResultId =
      data.incoming_inspection_hardware_result_id;
    this.hardwareTestProcedureSpecId = data.hardware_test_procedure_spec_id;
    this.inspectionHardwareResultId = data.inspection_hardware_result_id;
    this.readingMonitor = data.reading_monitor;
    this.causeStage = data.cause_stage;
    this.failureTypeId = data.failure_type_id;
    this.resultId = data.result_id;
    this.actualOutput = data.actual_output;
    this.createdBy = data.created_by;
    this.updatedBy = data.modified_by;
    this.files = data.files;
    this.createMetaData = data.create_meta_data;
    this.updateMetaData = data.update_meta_data;
    this.deleteFiles = data.documents_to_delete;
  }

  /**
   * Transforms data for inspection hardware result by ID request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  static getInspectionHardwareResultByIdRequestDTO(data) {
    const instanceObj = new InspectionHardwareResultRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      inspectionHardwareResultId: safeParseInt(
        instanceObj.inspectionHardwareResultId
      )
    };
  }

  /**
   * Transforms data for single hardware result upsert request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  static upsertHardwareResultRequestDTO(data) {
    const instanceObj = new InspectionHardwareResultRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      goodsInwardDetailId: safeParseInt(instanceObj.goodsInwardDetailId),
      inspectionHardwareResultId: safeParseInt(
        instanceObj.inspectionHardwareResultId
      ),
      hardwareTestProcedureSpecId: safeParseInt(
        instanceObj.hardwareTestProcedureSpecId
      ),
      readingMonitor: instanceObj.readingMonitor,
      causeStage: instanceObj.causeStage,
      failureTypeId: safeParseInt(instanceObj.failureTypeId),
      resultId: safeParseInt(instanceObj.resultId),
      actualOutput: instanceObj.actualOutput,
      createdBy: safeParseInt(instanceObj.createdBy),
      updatedBy: safeParseInt(instanceObj.updatedBy),
      files: instanceObj.files,
      createMetaData: instanceObj.createMetaData,
      updateMetaData: instanceObj.updateMetaData
        ? JSON.parse(instanceObj.updateMetaData)
        : [],
      deleteFiles: instanceObj.deleteFiles
        ? JSON.parse(instanceObj.deleteFiles)
        : []
    };
  }
}

/**
 * Response Data Transfer Object for Inspection Hardware Result
 * Transforms database records into a standardized response format
 * @class
 */
export class InspectionHardwareResultByIdResponseDTO {
  constructor(data) {
    this.inspectionHardwareResultId = data.id || null;
    this.hardwareTestProcedureSpecId =
      data.fk_eqms_hardware_test_procedure_spec_id || null;
    this.inspectionPartDetailsId =
      data.fk_eqms_incoming_inspection_part_details_id || null;
    this.readingMonitored = data.reading_monitored || null;
    this.causeStages = data.cause_stages || null;
    this.failureTypeId = data.fk_eqms_failure_type_lk_id || null;
    this.resultId = data.fk_eqms_verification_result_lk_id || null;
    this.supportingFiles =
      data.eqms_incoming_insp_hardware_result_supporting_files || [];
  }

  static getInspectionHardwareResultByIdResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new InspectionHardwareResultByIdResponseDTO(item);
      return {
        inspection_hardware_result_id: instanceObj.inspectionHardwareResultId,
        hardware_test_procedure_spec_id:
          instanceObj.hardwareTestProcedureSpecId,
        inspection_part_details_id: instanceObj.inspectionPartDetailsId,
        reading_monitored: instanceObj.readingMonitored,
        cause_stages: instanceObj.causeStages,
        failure_type_id: instanceObj.failureTypeId,
        result_id: instanceObj.resultId,
        documents:
          instanceObj.supportingFiles.map((file) => file.fk_eqms_file_id) || []
      };
    });
  }
}
