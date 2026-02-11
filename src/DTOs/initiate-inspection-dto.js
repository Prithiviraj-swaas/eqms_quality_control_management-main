/**
 * File Name: initiate-inspection-dto.js
 * Description: Data Transfer Objects for Initiate Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * Classification: Confidential
 */

import { safeParseInt, safeParseJSON } from '../utils/parsing-utils.js';
import commonConstants from '../constants/common-constants.js';

const {
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Helper function to collect all spec batch results from all batches
 * @description Extracts all specification batch results and adds batch_number to each
 * @param {Array} batchResults - Array of batch result objects
 * @returns {Array} Array of spec batch results with batch_number
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function collectAllSpecBatchResults(batchResults) {
  const allSpecBatchResults = [];
  for (const batchResult of batchResults) {
    const specBatchResults = batchResult.eqms_incoming_insp_spec_batch_results || [];
    for (const spec of specBatchResults) {
      allSpecBatchResults.push({
        ...spec,
        batch_number: batchResult.batch_number
      });
    }
  }
  return allSpecBatchResults;
}

/**
 * Helper function to group specification results by criteria ID
 * @description Groups observations by specification criteria ID
 * @param {Array} specResults - Array of specification results
 * @param {Function} mapObservation - Function to map each spec to observation format
 * @returns {Array} Grouped specification details
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function groupSpecificationsByCriteria(specResults, mapObservation) {
  const grouped = specResults.reduce((acc, spec) => {
    const criteriaId = spec.fk_eqms_incoming_inspection_spec_criteria_id;
    if (!acc[criteriaId]) {
      acc[criteriaId] = {
        specification_criteria_id: criteriaId,
        observation: []
      };
    }
    acc[criteriaId].observation.push(mapObservation(spec));
    return acc;
  }, {});
  return Object.values(grouped);
}

/**
 * Helper function to calculate number of units tested in a batch
 * @description Counts unique batch_unit_numbers in a batch
 * @param {Array} specBatchResults - Array of spec batch results for a batch
 * @returns {number} Number of unique units tested
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function calculateUnitsTested(specBatchResults) {
  const uniqueUnitNumbers = new Set();
  for (const spec of specBatchResults) {
    if (spec.batch_unit_number !== null && spec.batch_unit_number !== undefined) {
      uniqueUnitNumbers.add(spec.batch_unit_number);
    }
  }
  return uniqueUnitNumbers.size;
}

/**
 * Helper function to map deviation note to response format
 * @description Transforms deviation note data to response format
 * @param {Array} deviationNotes - Array of deviation note objects
 * @returns {Array} Transformed deviation note array
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function mapDeviationNotes(deviationNotes) {
  return deviationNotes.map(dev => ({
    deviation_note_id: dev.id,
    deviation_approval: dev.fk_eqms_selection_lk_id,
    reason_for_deviation: dev.deviation_reason,
    deviation_comments: dev.deviation_comments,
    reason_decision: dev.decision_reason,
    reason_decision_slug: null,
    reason_decision_selection_type: dev.eqms_selection_lk?.selection_type || null
  }));
}

/**
 * Helper function to map calibration details to response format
 * @description Transforms calibration details to response format
 * @param {Array} calibrationDetails - Array of calibration detail objects
 * @returns {Array} Transformed calibration details array
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function mapCalibrationDetails(calibrationDetails) {
  return calibrationDetails.map(cal => ({
    calibration_status: cal.calibration_status,
    calibration_date: cal.calibration_date,
    calibration_due_date: cal.calibration_due_date,
    fk_eqms_file_id: cal.fk_eqms_file_id
  }));
}

/**
 * Helper function to build common response fields
 * @description Creates common fields object for inspection response
 * @param {Object} instanceObj - Instance of InitiateInspectionResponseDTO
 * @returns {Object} Common response fields object
 * @author Aravind Sekar
 * @created 15-10-2025
 * @classification Confidential
 */
function buildCommonResponseFields(instanceObj) {
  return {
    initiate_inspection_result_id: instanceObj.initiateInspectionResultId,
    part_number: instanceObj.partNumber,
    part_description: instanceObj.partDescription,
    safety_critical: instanceObj.safetyCritical,
    aql: instanceObj.aql,
    drawing_number: instanceObj.drawingNumber,
    inspection_procedure: instanceObj.inspectionProcedure,
    po_reference_number: instanceObj.poReferenceNumber,
    supply_reference_number: instanceObj.supplyReferenceNumber,
    order_quantity: instanceObj.orderQuantity,
    supply_received: instanceObj.supplyReceived,
    quantity_received: instanceObj.quantityReceived,
    no_of_batch_received: instanceObj.noOfBatchReceived,
    unit_per_batch: instanceObj.unitPerBatch,
    unit_test_per_batch: instanceObj.unitTestPerBatch,
    inspection_quantity: instanceObj.inspectionQuantity,
    equipment_type: instanceObj.equipmentType,
    equipment_type_id: instanceObj.equipmentTypeId,
    equipment_item_id: instanceObj.equipmentItemId,
    calibration_details: mapCalibrationDetails(instanceObj.calibrationDetails),
    inspected_by: instanceObj.inspectedBy,
    inspection_date: instanceObj.inspectionDate,
    inspection_result_id: instanceObj.inspectionResultId,
    remarks: instanceObj.remarks,
    deviation_note: mapDeviationNotes(instanceObj.deviationNote),
    documents: instanceObj.documents
  };
}

/**
 * Request Data Transfer Object for Initiate Inspection Upsert
 * Transforms incoming request data into a standardized format
 * @class
 */
export class InitiateInspectionRequestDTO {
  /**
   * Constructor for InitiateInspectionRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.roleId = data.role_id;
    this.userId = data.user_id;
    this.rbacToken = data.rbac_token;
    this.authorization = data.authorization;
    this.incomingInspectionResultId = data.incoming_inspection_result_id;
    this.goodsInwardDetailId = data.goods_inward_detail_id;
    this.inspectionQuantity = data.inspection_quantity;
    this.equipmentItemId = data.equipment_item_id;
    this.batchReceived = data.batch_received;
    this.unitPerBatch = data.unit_per_batch;
    this.unitTestedPerBatch = data.unit_tested_per_batch;
    this.inspectedBy = data.inspected_by;
    this.inspectedDate = data.inspected_date;
    this.remarks = data.remarks;
    this.inspectionResult = data.inspection_result;
    this.inspectionSpecificationDetails = data.inspection_specification_details;
    this.deviationNote = data.deviation_note;
    this.files = data.files;
    this.createMetaData = data.create_meta_data;
    this.deleteFiles = data.documents_to_delete;
    this.updateMetaData = data.update_meta_data;
    this.rejectionPerBatch = data.rejection_per_batch;
    this.rejectionConfirmation = data.rejection_confirmation;
    this.partQuantityTypeId = data.part_quantity_type_id;
    this.createdBy = data.user_id;
    this.updatedBy = data.user_id;
  }

  /**
   * Transforms data for initiate inspection upsert request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  static upsertInitiateInspectionRequestDTO(data) {
    const instanceObj = new InitiateInspectionRequestDTO(data);

    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      roleId: safeParseInt(instanceObj.roleId),
      userId: safeParseInt(instanceObj.userId),
      rbacToken: instanceObj.rbacToken,
      authorization: instanceObj.authorization,
      incomingInspectionResultId: instanceObj.incomingInspectionResultId
        ? safeParseInt(instanceObj.incomingInspectionResultId)
        : null,
      goodsInwardDetailId: safeParseInt(instanceObj.goodsInwardDetailId),
      inspectionQuantity: safeParseInt(instanceObj.inspectionQuantity),
      equipmentItemId: instanceObj.equipmentItemId
        ? safeParseInt(instanceObj.equipmentItemId)
        : null,
      batchReceived: instanceObj.batchReceived ? safeParseInt(instanceObj.batchReceived) : null,
      unitPerBatch: instanceObj.unitPerBatch ? safeParseInt(instanceObj.unitPerBatch) : null,
      unitTestedPerBatch: instanceObj.unitTestedPerBatch
        ? safeParseInt(instanceObj.unitTestedPerBatch)
        : null,
      inspectedBy: instanceObj.inspectedBy ? safeParseInt(instanceObj.inspectedBy) : null,
      inspectedDate: instanceObj.inspectedDate || null,
      remarks: instanceObj.remarks || null,
      inspectionResult: instanceObj.inspectionResult
        ? safeParseInt(instanceObj.inspectionResult)
        : null,
      inspectionSpecificationDetails: instanceObj.inspectionSpecificationDetails
        ? safeParseJSON(instanceObj.inspectionSpecificationDetails)
        : [],
      deviationNote: instanceObj.deviationNote ? safeParseJSON(instanceObj.deviationNote) : null,
      files: instanceObj.files || [],
      createMetaData: instanceObj.createMetaData || null,
      deleteFiles: safeParseJSON(instanceObj.deleteFiles),
      updateMetaData: instanceObj.updateMetaData || null,
      rejectionPerBatch: instanceObj.rejectionPerBatch
        ? safeParseInt(instanceObj.rejectionPerBatch)
        : null,
      rejectionConfirmation: instanceObj.rejectionConfirmation
        ? safeParseInt(instanceObj.rejectionConfirmation)
        : null,
      partQuantityTypeId: instanceObj.partQuantityTypeId
        ? safeParseInt(instanceObj.partQuantityTypeId)
        : null,
      createdBy: safeParseInt(instanceObj.createdBy),
      updatedBy: safeParseInt(instanceObj.updatedBy)
    };
  }

  /**
   * Transforms data for initiate inspection fetch by ID request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  static getInitiateInspectionByIdRequestDTO(data) {
    return {
      tenantKey: safeParseInt(data.tenant_key),
      organizationId: safeParseInt(data.org_id),
      goodsInwardDetailId: safeParseInt(data.goods_inward_detail_id),
      partQuantityType: data.part_quantity_type || null,
      userId: safeParseInt(data.user_id)
    };
  }
}

/**
 * Response Data Transfer Object for Initiate Inspection Fetch
 * Transforms database data into API response format
 * @class
 */
export class InitiateInspectionResponseDTO {
  /**
   * Constructor for InitiateInspectionResponseDTO
   * @param {Object} data - Transformed data object
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  constructor(data) {
    this.initiateInspectionResultId =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.id || null;
    this.partNumber =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk?.part_number ||
      null;
    this.partDescription =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk
        ?.part_description || null;
    this.safetyCritical =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk?.type || null;
    this.aql =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk?.aql || null;
    this.drawingNumber =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk
        ?.drawing_number || null;
    this.poReferenceNumber =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.po_number || null;
    this.supplyReferenceNumber = data?.eqms_sanity_check_inspection?.supply_reference_number || null;
    this.orderQuantity =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.quantity || null;
    this.supplyReceived = data?.eqms_sanity_check_inspection?.supply_received || null;
    this.quantityReceived = data?.received_quantity || null;
    this.noOfBatchReceived =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.batch_recieved || null;
    this.unitPerBatch =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.units_per_batch || null;
    this.unitTestPerBatch =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.units_to_be_tested_per_batch || null;
    this.inspectionQuantity =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.inspection_quantity || null;
    this.equipmentType =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk
        ?.eqms_bom_assembly_parts?.eqms_pre_prod_bom_assembly_part_item_details
        ?.eqms_pre_prod_bom_applicable_settings?.eqms_pre_prod_incoming_inspection_specification
        ?.eqms_equipment_lk?.equipment_name || null;
    this.equipmentTypeId =
      data?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_part_lk
        ?.eqms_bom_assembly_parts?.eqms_pre_prod_bom_assembly_part_item_details
        ?.eqms_pre_prod_bom_applicable_settings?.eqms_pre_prod_incoming_inspection_specification
        ?.fk_eqms_equipment_lk_id || null;
    this.equipmentItemId =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.fk_eqms_equipment_item_id || null;
    this.calibrationDetails =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.eqms_equipment_item?.eqms_equipment_calibration_details || [];
    this.inspectedBy =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.fk_eqms_organization_employee_id || null;
    this.inspectionDate =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.inspected_date || null;
    this.inspectionResultId =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.fk_eqms_verification_result_lk_id || null;
    this.remarks =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.remarks || null;
    this.inspectionSpecificationDetails =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.eqms_incoming_insp_spec_results || [];
    this.deviationNote =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[ZERO]
        ?.eqms_incoming_inspection_deviation_note || [];
    this.documents =
      data?.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[
        ZERO
      ]?.eqms_incoming_inspection_results_supporting_files?.map(file => file.fk_eqms_file_id) || [];
  }

  /**
   * Transforms initiate inspection data to response format
   * @param {Array} data - Raw database data from Prisma
   * @returns {Array} Transformed response data
   * @author Esakkiraja
   * @created 2025-11-19
   * @classification Confidential
   */
  static getInitiateInspectionByIdResponseDTO(data) {
    return data.map(record => {
      const instanceObj = new InitiateInspectionResponseDTO(record);
      const commonFields = buildCommonResponseFields(instanceObj);

      return {
        ...commonFields,
        inspection_result_id: instanceObj.inspectionResultId,
        inspection_specification_details: groupSpecificationsByCriteria(
          instanceObj.inspectionSpecificationDetails,
          spec => ({
            specification_result_id: spec.id,
            batch_number: spec.batch_number,
            serial_number: spec.serial_number,
            test_observation: spec.test_observation,
            test_result: spec.fk_eqms_verification_result_lk_id,
            test_result_slug: spec.eqms_verification_result_lk?.slug || null,
            test_result_verification_result:
              spec.eqms_verification_result_lk?.verification_result || null
          })
        )
      };
    });
  }

  /**
   * Transforms initiate inspection unit data to response format
   * @description Returns unit-specific inspection data with unit results and spec unit results
   * @param {Array} data - Raw database data from Prisma
   * @returns {Array} Transformed response data with unit information
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static getInitiateInspectionUnitByIdResponseDTO(data) {
    return data.map(record => {
      const instanceObj = new InitiateInspectionResponseDTO(record);
      const unitResults =
        record.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[
          ZERO
        ]?.eqms_incoming_inspection_unit_results || [];

      const commonFields = buildCommonResponseFields(instanceObj);
      const unitResult = unitResults[ZERO];
      const specUnitResults = unitResult?.eqms_incoming_insp_spec_unit_results || [];

      return {
        ...commonFields,
        inspection_result: unitResult?.fk_eqms_verification_result_lk_id || null,
        inspection_result_slug: unitResult?.eqms_verification_result_lk?.slug || null,
        inspection_result_verification_result:
          unitResult?.eqms_verification_result_lk?.verification_result || null,
        inspection_specification_details: groupSpecificationsByCriteria(specUnitResults, spec => ({
          specification_result_id: spec.id,
          unit_number: spec.unit_number,
          serial_number: spec.serial_number,
          test_observation: spec.test_observation,
          test_result: spec.fk_eqms_verification_result_lk_id,
          test_result_slug: spec.eqms_verification_result_lk?.slug || null,
          test_result_verification_result:
            spec.eqms_verification_result_lk?.verification_result || null
        }))
      };
    });
  }

  /**
   * Transforms initiate inspection batch data to response format
   * @description Returns batch-specific inspection data with batch results and spec batch results
   * @param {Array} data - Raw database data from Prisma
   * @returns {Array} Transformed response data with batch information
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static getInitiateInspectionBatchByIdResponseDTO(data) {
    return data.map(record => {
      const instanceObj = new InitiateInspectionResponseDTO(record);
      const batchResults =
        record.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[
          ZERO
        ]?.eqms_incoming_inspection_batch_results || [];

      const commonFields = buildCommonResponseFields(instanceObj);
      const inspectionResults =
        record.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_incoming_inspection_results?.[
          ZERO
        ];
      const allSpecBatchResults = collectAllSpecBatchResults(batchResults);

      return {
        ...commonFields,
        inspection_result: instanceObj.inspectionResultId,
        inspection_result_slug: inspectionResults?.eqms_verification_result_lk?.slug || null,
        inspection_result_verification_result:
          inspectionResults?.eqms_verification_result_lk?.verification_result || null,
        rejection_per_batch: inspectionResults?.rejection_per_batch || null,
        inspection_specification_details: groupSpecificationsByCriteria(
          allSpecBatchResults,
          spec => ({
            specification_result_id: spec.id,
            batch_number: spec.batch_number,
            batch_unit_number: spec.batch_unit_number,
            test_observation: spec.test_observation,
            test_result: spec.fk_eqms_verification_result_lk_id,
            test_result_slug: spec.eqms_verification_result_lk?.slug || null,
            test_result_verification_result:
              spec.eqms_verification_result_lk?.verification_result || null
          })
        ),
        batch: batchResults.map(batchResult => {
          const specBatchResults = batchResult.eqms_incoming_insp_spec_batch_results || [];
          const noOfUnitsTested = calculateUnitsTested(specBatchResults);

          return {
            batch_result_id: batchResult.id,
            batch_number: batchResult.batch_number,
            no_of_units_tested: noOfUnitsTested,
            no_of_rejections_as_per_aql: inspectionResults?.rejection_per_batch || null,
            no_of_units_failed: batchResult.units_failed_count,
            verification_result_id: batchResult.fk_eqms_verification_result_lk_id || null,
            verification_result_slug: batchResult.eqms_verification_result_lk?.slug || null,
            verification_result:
              batchResult.eqms_verification_result_lk?.verification_result || null
          };
        })
      };
    });
  }
}
