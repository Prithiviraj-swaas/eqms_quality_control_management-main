/**
 * File Name: non-conformance-details-dto.js
 * Description: Data Transfer Objects for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';

const {
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Request Data Transfer Object for Non-Conformance Details
 * Transforms incoming request data into a standardized format
 * @class
 */
export class NonConformanceDetailsRequestDTO {
  /**
   * Constructor for NonConformanceDetailsRequestDTO
   * @param {Object} data - Raw request data
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.inspectionResultId = data.inspection_result_id;
    this.inspectionPartDetailsId = data.inspection_part_details_id;
    this.nonConformanceDetailsId = data.non_conformance_details_id;
    this.defectDetails = data.defect_details;
    this.actionPlanSlug = data.action_plan_slug;
    this.returnDetails = data.return_details;
    this.disposalInformation = data.disposal_informmation;
    this.scrapDescription = data.scrap_description;
    this.employeeId = data.employee_id;
    this.reworkInstruction = data.rework_instruction;
    this.documentsToCreate = data.documents_to_create;
    this.createMetaData = data.create_meta_data;
    this.updateMetaData = data.update_meta_data;
    this.documentsToDelete = data.documents_to_delete;
    this.status = data.status;
    this.updatedBy = data.user_id;
    this.createdBy = data.user_id;
    this.authorization = data.authorization;
    this.rbacToken = data.rbac_token;
    this.roleId = data.role_id;
  }

  /**
   * Transforms data for non-conformance details list request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static getNonConformanceDetailsListRequestDTO(data) {
    const instanceObj = new NonConformanceDetailsRequestDTO(data);
    return {
      tenantKey: Number(instanceObj.tenantKey),
      organizationId: Number(instanceObj.organizationId),
      status: instanceObj.status ? Number(instanceObj.status) : null
    };
  }

  /**
   * Transforms data for non-conformance details by inspection result ID request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static getNonConformanceDetailsByIdRequestDTO(data) {
    const instanceObj = new NonConformanceDetailsRequestDTO(data);
    return {
      tenantKey: Number(instanceObj.tenantKey),
      organizationId: Number(instanceObj.organizationId),
      inspectionResultId: Number(instanceObj.inspectionResultId),
      nonConformanceDetailsId: instanceObj.nonConformanceDetailsId
        ? Number(instanceObj.nonConformanceDetailsId)
        : null,
      authorization: data.authorization || data.Authorization,
      rbacToken: data.rbac_token,
      roleId: data.role_id ? Number(data.role_id) : null,
      userId: data.user_id ? Number(data.user_id) : null
    };
  }

  /**
   * Transforms data for non-conformance details upsert request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static upsertNonConformanceDetailsRequestDTO(data) {
    const instanceObj = new NonConformanceDetailsRequestDTO(data);
    return {
      tenantKey: Number(instanceObj.tenantKey),
      organizationId: Number(instanceObj.organizationId),
      inspectionResultId: Number(instanceObj.inspectionResultId),
      nonConformanceDetailsId: instanceObj.nonConformanceDetailsId
        ? Number(instanceObj.nonConformanceDetailsId)
        : null,
      defectDetails: instanceObj.defectDetails,
      actionPlanSlug: instanceObj.actionPlanSlug || null,
      returnDetails: instanceObj.returnDetails || null,
      disposalInformation: instanceObj.disposalInformation || null,
      scrapDescription: instanceObj.scrapDescription || null,
      employeeId: instanceObj.employeeId ? Number(instanceObj.employeeId) : null,
      reworkInstruction: instanceObj.reworkInstruction || null,
      documentsToCreate: instanceObj.documentsToCreate || null,
      createMetaData: instanceObj.createMetaData || {},
      updateMetaData: instanceObj.updateMetaData? JSON.stringify(instanceObj.updateMetaData) :  {},
      documentsToDelete: instanceObj.documentsToDelete || [],
      status: instanceObj.status ? Number(instanceObj.status) : null,
      createdBy: Number(instanceObj.createdBy),
      updatedBy: Number(instanceObj.updatedBy),
      authorization: data.authorization || data.Authorization,
      rbacToken: data.rbac_token,
      roleId: data.role_id ? Number(data.role_id) : null
    };
  }

}

/**
 * Response Data Transfer Object for Non-Conformance Details
 * Transforms database response into API response format
 * @class
 */
export class NonConformanceDetailsResponseDTO {
  /**
   * Constructor for NonConformanceDetailsResponseDTO
   * @param {Object} data - Database response data
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  constructor(data) {
    // Purchase Order and Part information
    const purchaseOrderPartDetail = data.eqms_purchase_order_part_detail?.[ZERO];
    const vendorPartCategoryMapper = purchaseOrderPartDetail?.eqms_vendor_part_category_mapper;
    const partCategory = vendorPartCategoryMapper?.eqms_part_category;
    const partLk = partCategory?.eqms_part_lk?.[ZERO];
    const partLkCategory = partLk?.eqms_part_category;
    const inspectionPartDetails = purchaseOrderPartDetail?.eqms_incoming_inspection_part_details;

    this.purchaseOrderNumber = data.po_number ?? null;
    this.purchaseOrderDate = data.po_date ?? null;
    this.partCategory = partLkCategory?.part_category_name ?? null;
    this.partNumber = partLk?.part_number ?? null;
    this.inspectionPartDetailsId = inspectionPartDetails?.[ZERO]?.id ?? null;
  }

  /**
   * Extracts deviation note details from inspection result
   * @param {Object} inspectionResult - Inspection result object
   * @returns {Array|null} Array of deviation note details or null
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static extractDeviationNotes(inspectionResult) {
    const deviationNotes =
      inspectionResult.eqms_incoming_inspection_deviation_note || [];

    if (deviationNotes.length === ZERO) {
      return null;
    }

    return deviationNotes.map(note => ({
      id: note.id ?? null
    }));
  }

  /**
   * Processes inspection results and adds records to result array
   * @param {Object} inspectionResult - Inspection result object
   * @param {Object} purchaseOrder - Purchase order object
   * @param {string} partCategory - Part category name
   * @param {string} partNumber - Part number
   * @param {Array} result - Result array to append to
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static processInspectionResults(
    inspectionResult,
    purchaseOrder,
    partCategory,
    partNumber,
    result
  ) {
    const nonConformanceDetails =
      inspectionResult.eqms_non_conformance_details || [];
    const deviationNotes = this.extractDeviationNotes(inspectionResult);

    // Only return records if deviation notes exist
    if (deviationNotes === null || deviationNotes.length === ZERO) {
      return;
    }

    if (nonConformanceDetails.length > ZERO) {
      // Create one record per non-conformance detail
      nonConformanceDetails.forEach(nonConformanceDetail => {
        result.push({
          purchase_order_number: purchaseOrder?.po_number ?? null,
          purchase_order_date: purchaseOrder?.po_date ?? null,
          part_category: partCategory,
          part_number: partNumber,
          inspection_result_id: inspectionResult.id ?? null,
          non_conformance_details_id: nonConformanceDetail.id ?? null
        });
      });
    } else {
      // If no non-conformance details, still return one record with null
      result.push({
        purchase_order_number: purchaseOrder?.po_number ?? null,
        purchase_order_date: purchaseOrder?.po_date ?? null,
        part_category: partCategory,
        part_number: partNumber,
        inspection_result_id: inspectionResult.id ?? null,
        non_conformance_details_id: null
      });
    }
  }

  /**
   * Processes inspection part details and adds records to result array
   * @param {Object} inspectionPartDetail - Inspection part detail object
   * @param {Object} purchaseOrder - Purchase order object
   * @param {string} partCategory - Part category name
   * @param {string} partNumber - Part number
   * @param {Array} result - Result array to append to
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static processInspectionPartDetails(
    inspectionPartDetail,
    purchaseOrder,
    partCategory,
    partNumber,
    result
  ) {
    const inspectionResults =
      inspectionPartDetail.eqms_incoming_inspection_results || [];

    inspectionResults.forEach(inspectionResult => {
      this.processInspectionResults(
        inspectionResult,
        purchaseOrder,
        partCategory,
        partNumber,
        result
      );
    });
  }

  /**
   * Processes purchase order part details and adds records to result array
   * @param {Object} purchaseOrderPartDetail - Purchase order part detail object
   * @param {string} partCategory - Part category name
   * @param {string} partNumber - Part number
   * @param {Array} result - Result array to append to
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static processPurchaseOrderPartDetails(
    purchaseOrderPartDetail,
    partCategory,
    partNumber,
    result
  ) {
    const purchaseOrder = purchaseOrderPartDetail.eqms_purchase_order;

    // Based on join query structure: purchase_order_part_detail ->
    // eqms_sanity_check_inspection -> eqms_goods_inward_detail ->
    // eqms_incoming_inspection_part_details
    const sanityCheckInspectionData =
      purchaseOrderPartDetail.eqms_sanity_check_inspection;
    let sanityCheckInspections = [];
    if (Array.isArray(sanityCheckInspectionData)) {
      sanityCheckInspections = sanityCheckInspectionData;
    } else if (sanityCheckInspectionData) {
      sanityCheckInspections = [sanityCheckInspectionData];
    }

    sanityCheckInspections.forEach(sanityCheckInspection => {
      const goodsInwardDetailData =
        sanityCheckInspection?.eqms_goods_inward_detail;
      let goodsInwardDetails = [];
      if (Array.isArray(goodsInwardDetailData)) {
        goodsInwardDetails = goodsInwardDetailData;
      } else if (goodsInwardDetailData) {
        goodsInwardDetails = [goodsInwardDetailData];
      }

      goodsInwardDetails.forEach(goodsInwardDetail => {
        const inspectionPartDetails =
          goodsInwardDetail.eqms_incoming_inspection_part_details || [];

        inspectionPartDetails.forEach(inspectionPartDetail => {
          this.processInspectionPartDetails(
            inspectionPartDetail,
            purchaseOrder,
            partCategory,
            partNumber,
            result
          );
        });
      });
    });
  }

  /**
   * Processes vendor mappers and adds records to result array
   * @param {Object} mapper - Vendor part category mapper object
   * @param {string} partCategory - Part category name
   * @param {string} partNumber - Part number
   * @param {Array} result - Result array to append to
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static processVendorMappers(mapper, partCategory, partNumber, result) {
    const purchaseOrderPartDetails = mapper.eqms_purchase_order_part_detail || [];

    purchaseOrderPartDetails.forEach(purchaseOrderPartDetail => {
      this.processPurchaseOrderPartDetails(
        purchaseOrderPartDetail,
        partCategory,
        partNumber,
        result
      );
    });
  }

  /**
   * Transforms database response to Non-Conformance Details list response
   * @param {Array} data - Array of database records
   * @returns {Array} Transformed response array
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static getNonConformanceDetailsListResponseDTO(data) {
    const result = [];

    data.forEach(partLk => {
      const partNumber = partLk.part_number ?? null;
      // Extract part category from eqms_part_category (added to join query)
      const partCategory = partLk.eqms_part_category?.part_category_name ?? null;

      // Based on join query structure: part_lk -> eqms_purchase_order_part_detail (array)
      const purchaseOrderPartDetails = partLk.eqms_purchase_order_part_detail || [];

      purchaseOrderPartDetails.forEach(purchaseOrderPartDetail => {
        this.processPurchaseOrderPartDetails(
          purchaseOrderPartDetail,
          partCategory,
          partNumber,
          result
        );
      });
    });

    return result;
  }


  /**
   * Extracts action plan details from non-conformance detail
   * @param {Object} nonConformanceDetail - Non-conformance detail object
   * @returns {Object|null} Action plan details or null
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static extractActionPlanDetails(nonConformanceDetail) {
    if (!nonConformanceDetail.fk_eqms_action_planned_lk_id) {
      return null;
    }

    // Based on join query structure, these are arrays
    const returnDetails =
      nonConformanceDetail.eqms_action_planned_return_details?.[ZERO];
    const scrapDetails =
      nonConformanceDetail.eqms_action_planned_scrap_details?.[ZERO];
    const reworkDetails =
      nonConformanceDetail.eqms_action_planned_rework_details?.[ZERO];

    if (returnDetails) {
      return {
        type: 'return',
        id: returnDetails.id ?? null,
        return_description: returnDetails.return_description ?? null,
        status: returnDetails.status ?? null
      };
    }

    if (scrapDetails) {
      return {
        type: 'scrap',
        id: scrapDetails.id ?? null,
        scrap_description: scrapDetails.scrap_description ?? null,
        scrap_disposal_remarks: scrapDetails.scrap_disposal_remarks ?? null,
        status: scrapDetails.status ?? null
      };
    }

    if (reworkDetails) {
      return {
        type: 'rework',
        id: reworkDetails.id ?? null,
        employee_id: reworkDetails.fk_eqms_organization_employee_id ?? null,
        rework_instructions: reworkDetails.rework_instructions ?? null,
        status: reworkDetails.status ?? null
      };
    }

    return null;
  }

  /**
   * Extracts file IDs from non-conformance detail
   * @param {Object} nonConformanceDetail - Non-conformance detail object
   * @returns {Array} Array of file IDs
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static extractFileIds(nonConformanceDetail) {
    if (!nonConformanceDetail) {
      return [];
    }
    const supportingFiles =
      nonConformanceDetail.eqms_non_conformance_details_supporting_files || [];
    return supportingFiles.map(file => file.fk_eqms_file_id);
  }

  /**
   * Builds base response object with part and inspection data
   * @param {Object} partInfo - Part information object
   * @param {Object} inspectionResult - Inspection result object
   * @returns {Object} Base response object
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static buildBaseResponse(partInfo, inspectionResult) {
    return {
      part_category: partInfo.partCategory?.part_category_name || null,
      part_number: partInfo.partNumber || null,
      part_name: partInfo.partName || null,
      unit_batch: inspectionResult.eqms_incoming_inspection_batch_results?.batch_number || null,
      aql: partInfo.aql ?? null,
      serial_number: partInfo.serialNumber ?? null,
      date_inspected: inspectionResult.created_date || null,
      test_observation: inspectionResult.remarks || null,
      location: partInfo.location ?? null
    };
  }

  /**
   * Builds response object for non-conformance details
   * @param {Object} partInfo - Part information object
   * @param {Object} inspectionResult - Inspection result object
   * @param {Object} nonConformanceDetail - Non-conformance detail object
   * @param {Object} actionPlan - Action plan object
   * @returns {Object} Response object
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static buildNonConformanceResponse(partInfo, inspectionResult, nonConformanceDetail, actionPlan) {
    const baseResponse = this.buildBaseResponse(partInfo, inspectionResult);
    const actionPlanDetails = nonConformanceDetail
      ? this.extractActionPlanDetails(nonConformanceDetail)
      : null;
    const fileIds = this.extractFileIds(nonConformanceDetail);

    return {
      ...baseResponse,
      defects_description: nonConformanceDetail?.defects_description || null,
      status: nonConformanceDetail?.status || null,
      action_plan_id: nonConformanceDetail?.fk_eqms_action_planned_lk_id || null,
      action_plan_name: actionPlan?.action_planned || null,
      action_plan_details: actionPlanDetails,
      file_ids: fileIds,
      non_conformance_details_id: nonConformanceDetail?.id || null
    };
  }

  /**
   * Extracts part information from inspection result
   * @param {Object} inspectionResult - Inspection result object
   * @returns {Object} Part information object
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static extractPartInfo(inspectionResult) {
    // Based on join query structure:
    // eqms_incoming_inspection_part_details -> eqms_goods_inward_detail ->
    // eqms_sanity_check_inspection -> eqms_purchase_order_part_detail -> eqms_part_lk
    const partDetails = inspectionResult.eqms_incoming_inspection_part_details || null;
    if (!partDetails) {
      return {
        partCategory: null,
        partNumber: null,
        partName: null,
        aql: null,
        serialNumber: null,
        location: null
      };
    }

    const goodsInwardDetail = partDetails.eqms_goods_inward_detail || null;
    if (!goodsInwardDetail) {
      return {
        partCategory: null,
        partNumber: null,
        partName: null,
        aql: null,
        serialNumber: null,
        location: null
      };
    }

    const sanityCheckInspection = goodsInwardDetail.eqms_sanity_check_inspection || null;
    if (!sanityCheckInspection) {
      return {
        partCategory: null,
        partNumber: null,
        partName: null,
        aql: null,
        serialNumber: null,
        location: null
      };
    }

    const purchaseOrderPartDetail = sanityCheckInspection.eqms_purchase_order_part_detail || null;
    if (!purchaseOrderPartDetail) {
      return {
        partCategory: null,
        partNumber: null,
        partName: null,
        aql: null,
        serialNumber: null,
        location: null
      };
    }

    // eqms_part_lk is directly under eqms_purchase_order_part_detail
    const partLk = purchaseOrderPartDetail.eqms_part_lk || null;
    if (!partLk) {
      return {
        partCategory: null,
        partNumber: null,
        partName: null,
        aql: null,
        serialNumber: null,
        location: null
      };
    }

    // Extract serial_number from nested structure (array in join)
    const sampleOrderInspectionCriteria =
      partLk.eqms_sample_order_inspection_criteria || [];
    let serialNumber = null;

    if (sampleOrderInspectionCriteria.length > ZERO) {
      const criteria = sampleOrderInspectionCriteria[ZERO];
      const specifications =
        criteria.eqms_sample_order_inspection_specification || [];
      if (specifications.length > ZERO) {
        const specification = specifications[ZERO];
        const specResults = specification.eqms_sample_order_insp_spec_results || [];
        if (specResults.length > ZERO) {
          serialNumber = specResults[ZERO].serial_number ?? null;
        }
      }
    }

    // Extract location details (array in join)
    const partLocationDetails = partLk.eqms_part_location_details || [];
    let location = null;
    if (partLocationDetails.length > ZERO) {
      const locationDetail = partLocationDetails[ZERO];
      location = {
        id: locationDetail.id ?? null,
        floor: locationDetail.floor ?? null,
        room: locationDetail.room ?? null,
        shelf_details: locationDetail.shelf_details ?? null,
        unit_name: locationDetail.unit_name ?? null,
        address: locationDetail.address ?? null
      };
    }

    // Note: partCategory is not available in the join query structure
    // The join goes through: goods_inward_detail -> sanity_check_inspection -> purchase_order_part_detail -> part_lk
    return {
      partCategory: null,
      partNumber: partLk.part_number ?? null,
      partName: partLk.part_name ?? null,
      aql: partLk.aql ?? null,
      serialNumber,
      location
    };
  }

  /**
   * Processes a single inspection result and adds to result array
   * @param {Object} inspectionResult - Inspection result object
   * @param {Array} result - Result array to append to
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static processInspectionResult(inspectionResult, result) {
    const partInfo = this.extractPartInfo(inspectionResult);
    const nonConformanceDetailsArray =
      inspectionResult.eqms_non_conformance_details || [];

    if (nonConformanceDetailsArray.length === ZERO) {
      const emptyResponse = this.buildNonConformanceResponse(
        partInfo,
        inspectionResult,
        null,
        null
      );
      result.push(emptyResponse);
      return;
    }

    nonConformanceDetailsArray.forEach(nonConformanceDetail => {
      const actionPlan = nonConformanceDetail.eqms_action_planned_lk || {};
      const response = this.buildNonConformanceResponse(
        partInfo,
        inspectionResult,
        nonConformanceDetail,
        actionPlan
      );
      result.push(response);
    });
  }

  /**
   * Transforms database response to Non-Conformance Details by ID response
   * @param {Array|Object} data - Database record(s) - array from fetchAllRecord
   * @returns {Array|Object} Transformed response object(s)
   * @author Venkata Surya
   * @created 2025-11-12
   * @classification Confidential
   */
  static getNonConformanceDetailsByIdResponseDTO(data) {
    const inspectionResultsArray = Array.isArray(data) ? data : [data];
    const result = [];

    inspectionResultsArray.forEach(inspectionResult => {
      this.processInspectionResult(inspectionResult, result);
    });

    return result;
  }
}

