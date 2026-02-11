/**
 * File Name: test-procedure-inspection-dto.js
 * Description: Data Transfer Objects for Test Procedure Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';

/**
 * Request Data Transfer Object for Inspection Software Result
 * Transforms incoming request data into a standardized format
 * @class
 */
export class InspectionSoftwareResultRequestDTO {
  /**
   * Constructor for InspectionSoftwareResultRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-14
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.goodsInwardDetailId = data.goods_inward_detail_id;
    this.inspectionSoftwareResultId = data.inspection_software_result_id;
    this.softwareTestProcedureSpecId = data.software_test_procedure_spec_id;
    this.actualOutput = data.actual_output;
    this.resultId = data.result_id;
    this.createdBy = data.created_by;
    this.updatedBy = data.modified_by;
    this.files = data.files;
    this.createMetaData = data.create_meta_data;
    this.updateMetaData = data.update_meta_data;
    this.deleteFiles = data.documents_to_delete;
  }

  /**
   * Transforms data for single inspection software result upsert request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  static upsertInspectionSoftwareResultRequestDTO(data) {
    const instanceObj = new InspectionSoftwareResultRequestDTO(data);

    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      goodsInwardDetailId: safeParseInt(instanceObj.goodsInwardDetailId),
      inspectionSoftwareResultId: safeParseInt(
        instanceObj.inspectionSoftwareResultId
      ),
      softwareTestProcedureSpecId: safeParseInt(
        instanceObj.softwareTestProcedureSpecId
      ),
      actualOutput: instanceObj.actualOutput,
      resultId: safeParseInt(instanceObj.resultId),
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

  static getInspectionSoftwareResultByIdRequestDTO(data) {
    const instanceObj = new InspectionSoftwareResultRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      inspectionSoftwareResultId: safeParseInt(
        instanceObj.inspectionSoftwareResultId
      )
    };
  }
}

export class InspectionSoftwareResultByIdResponseDTO {
  constructor(data) {
    this.inspectionSoftwareResultId = data.id;
    this.softwareTestProcedureSpecId =
      data.fk_eqms_software_test_procedure_spec_id;
    this.actualOutput = data.actual_output;
    this.resultId = data.fk_eqms_verification_result_lk_id;
    this.documents = data.eqms_incoming_insp_software_result_supporting_files;
  }
  static getInspectionSoftwareByIdResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new InspectionSoftwareResultByIdResponseDTO(item);
      return {
        inspection_software_result_id:
          instanceObj.inspectionSoftwareResultId,
        software_test_procedure_spec_id:
          instanceObj.softwareTestProcedureSpecId,
        actual_output: instanceObj.actualOutput,
        result_id: instanceObj.resultId,
        documents: instanceObj.documents.map(
          (document) => document.fk_eqms_file_id
        )
      };
    });
  }
}
