/**
 * File Name: inspection-specification-dto.js
 * Description: Data Transfer Objects for Inspection Specification module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';
import commonConstants from '../constants/common-constants.js';

const {
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Request Data Transfer Object for Inspection Specification
 * Transforms incoming request data into a standardized format
 * @class
 */
export class InspectionSpecificationRequestDTO {
  /**
   * Constructor for InspectionSpecificationRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.goodsInwardDetailId = data.goods_inward_detail_id;
    this.type = data.type;
  }

  /**
   * Transforms data for inspection specification by goods inward detail ID request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  static getInspectionSpecificationByGoodsInwardDetailIdRequestDTO(data) {
    const instanceObj = new InspectionSpecificationRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      goodsInwardDetailId: safeParseInt(instanceObj.goodsInwardDetailId),
      type: instanceObj.type
    };
  }
}

/**
 * Response Data Transfer Object for Inspection Specification
 * Transforms database records into a standardized response format
 * @class
 */
export class HardwareTestProcedureInspectionResponseDTO {
  constructor(data) {
    this.hardwareTestProcedureSpecId = data.id || null;
    this.hardwareDescription = data.hardware_description || null;
    this.hardwareType = data.hardware_type || null;
    this.idealValue = data.ideal_value || null;
    this.toleranceMinValue = data.tolerance_min_value || null;
    this.toleranceMaxValue = data.tolerance_max_value || null;
    this.unit = data.unit || null;
    this.incomingInspectionHardwareResultId =
      data.eqms_incoming_inspection_hardware_result?.[ZERO]?.id || null;
    this.resultId =
      data.eqms_incoming_inspection_hardware_result?.[ZERO]
        ?.eqms_verification_result_lk.ref_id || null;
    this.result =
      data.eqms_incoming_inspection_hardware_result?.[ZERO]
        ?.eqms_verification_result_lk.verification_result || null;
    this.resultSlug =
      data.eqms_incoming_inspection_hardware_result?.[ZERO]
        ?.eqms_verification_result_lk.slug || null;
  }

  static getHardwareTestProcedureInspectionResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new HardwareTestProcedureInspectionResponseDTO(item);
      return {
        hardware_test_procedure_spec_id:
          instanceObj.hardwareTestProcedureSpecId,
        hardware_description: instanceObj.hardwareDescription,
        hardware_type: instanceObj.hardwareType,
        ideal_value: instanceObj.idealValue,
        tolerance_min_value: instanceObj.toleranceMinValue,
        tolerance_max_value: instanceObj.toleranceMaxValue,
        unit: instanceObj.unit,
        incoming_inspection_hardware_result_id:
          instanceObj.incomingInspectionHardwareResultId,
        result_id: instanceObj.resultId,
        result: instanceObj.result,
        result_slug: instanceObj.resultSlug
      };
    });
  }
}

export class SoftwareTestProcedureInspectionResponseDTO {
  constructor(data) {
    this.softwareTestProcedureSpecId = data.id || null;
    this.unitTestCaseDescription = data.unit_test_case_description || null;
    this.expectedOutput = data.expected_output || null;
    this.actualOutput = data.actual_output || null;
    this.incomingInspectionSoftwareResultId =
      data.eqms_incoming_inspection_software_result?.[ZERO]?.id || null;
    this.resultId =
      data.eqms_incoming_inspection_software_result?.[ZERO]
        ?.eqms_verification_result_lk.ref_id || null;
    this.result =
      data.eqms_incoming_inspection_software_result?.[ZERO]
        ?.eqms_verification_result_lk.verification_result || null;
    this.resultSlug =
      data.eqms_incoming_inspection_software_result?.[ZERO]
        ?.eqms_verification_result_lk.slug || null;
  }

  static getSoftwareTestProcedureInspectionResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new SoftwareTestProcedureInspectionResponseDTO(item);
      return {
        software_test_procedure_spec_id:
          instanceObj.softwareTestProcedureSpecId,
        unit_test_case_description: instanceObj.unitTestCaseDescription,
        expected_output: instanceObj.expectedOutput,
        incoming_inspection_software_result_id:
          instanceObj.incomingInspectionSoftwareResultId,
        result_id: instanceObj.resultId,
        result: instanceObj.result,
        result_slug: instanceObj.resultSlug
      };
    });
  }
}
