/**
 * File Name: sanity-check-inspection-dto.js
 * Description: DTO classes for sanity check inspection data transformation
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */

import commonConstants from '../constants/common-constants.js';

const {
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Request Data Transfer Object for Sanity Check Inspection
 * Transforms incoming request data into a standardized format
 * @class
 */
export class SanityCheckInspectionRequestDTO {
  /**
   * Constructor for SanityCheckInspectionRequestDTO
   * @param {Object} data - Raw request data
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.sanityCheckInspectionId = data.sanity_check_inspection_id;
    this.partDetailId = data.part_detail_id;
    this.purchaseOrderId = data.purchase_order_id;
    this.vendorId = data.vendor_id;
    this.partNumberId = data.part_number_id;
    this.specifications = data.specifications;
    this.supplyReferenceNo = data.supply_reference_no;
    this.supplyReceived = data.supply_received;
    this.remarks = data.remarks;
    this.status = data.status;
    this.files = data.files;
    this.createMetaData = data.create_meta_data;
    this.documentsToDelete = data.documents_to_delete;
    this.updateMetaData = data.update_meta_data;
    this.createdBy = data.created_by;
    this.modifiedBy = data.modified_by;
    this.userId = data.user_id;
    this.roleId = data.role_id;
    this.authorization = data.authorization;
    this.rbacToken = data.rbac_token;
    this.workFlowStatus = data.workflow_status;
  }

  /**
   * Transforms request data for fetching sanity check inspection list
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request payload
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  static getSanityCheckInspectionListRequestDTO(data) {
    const instanceObj = new SanityCheckInspectionRequestDTO(data);

    let workFlowStatus = null;
    if (instanceObj.workFlowStatus) {
      if (typeof instanceObj.workFlowStatus === 'string'
        && instanceObj.workFlowStatus.includes(',')) {
        workFlowStatus = instanceObj.workFlowStatus.split(',')
          .map(item => item.trim())
          .filter(item => item !== '');
      } else {
        workFlowStatus = instanceObj.workFlowStatus;
      }
    }

    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      status: instanceObj.status ? parseInt(instanceObj.status) : null,
      purchaseOrderId: instanceObj.purchaseOrderId ? parseInt(instanceObj.purchaseOrderId) : null,
      partDetailId: instanceObj.partDetailId ? parseInt(instanceObj.partDetailId) : null,
      vendorId: instanceObj.vendorId ? parseInt(instanceObj.vendorId) : null,
      workFlowStatus,
      authorization: instanceObj.authorization,
      rbacToken: instanceObj.rbacToken,
      roleId: instanceObj.roleId ? parseInt(instanceObj.roleId) : null,
      userId: instanceObj.userId ? parseInt(instanceObj.userId) : null
    };
  }

  /**
   * Transforms request data for fetching sanity check inspection by ID
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request payload
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  static getSanityCheckInspectionByIdRequestDTO(data) {
    const instanceObj = new SanityCheckInspectionRequestDTO(data);
    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      sanityCheckInspectionId: instanceObj.sanityCheckInspectionId
        ? parseInt(instanceObj.sanityCheckInspectionId)
        : null,
      purchaseOrderId: instanceObj.purchaseOrderId ? parseInt(instanceObj.purchaseOrderId) : null,
      partDetailId: instanceObj.partDetailId ? parseInt(instanceObj.partDetailId) : null,
      partNumberId: instanceObj.partNumberId ? parseInt(instanceObj.partNumberId) : null,
      authorization: instanceObj.authorization,
      rbacToken: instanceObj.rbacToken,
      roleId: instanceObj.roleId ? parseInt(instanceObj.roleId) : null,
      userId: instanceObj.userId ? parseInt(instanceObj.userId) : null,
      createdBy: instanceObj.createdBy ? parseInt(instanceObj.createdBy) : null
    };
  }

  /**
   * Transforms request data for upserting sanity check inspection
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request payload
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  static upsertSanityCheckInspectionRequestDTO(data) {
    const instanceObj = new SanityCheckInspectionRequestDTO(data);
    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      sanityCheckInspectionId: instanceObj.sanityCheckInspectionId
        ? parseInt(instanceObj.sanityCheckInspectionId)
        : null,
      partDetailId: parseInt(instanceObj.partDetailId),
      specifications: instanceObj.specifications,
      supplyReferenceNo: instanceObj.supplyReferenceNo,
      supplyReceived: instanceObj.supplyReceived ? parseInt(instanceObj.supplyReceived) : null,
      remarks: instanceObj.remarks,
      status: instanceObj.status ? parseInt(instanceObj.status) : null,
      files: instanceObj.files || [],
      createMetaData: instanceObj.createMetaData,
      documentsToDelete: instanceObj.documentsToDelete,
      updateMetaData: instanceObj.updateMetaData,
      createdBy: parseInt(instanceObj.createdBy),
      modifiedBy: parseInt(instanceObj.modifiedBy),
      authorization: instanceObj.authorization,
      rbacToken: instanceObj.rbacToken,
      roleId: instanceObj.roleId ? parseInt(instanceObj.roleId) : null,
      userId: instanceObj.createdBy ? parseInt(instanceObj.createdBy) : null
    };
  }
}

/**
 * Response Data Transfer Object for Sanity Check Inspection
 * Transforms database records into API response format
 * @class
 */
export class SanityCheckInspectionResponseDTO {
  /**
   * Constructor for SanityCheckInspectionResponseDTO
   * @param {Object} data - Raw database record
   * @author Aruna Swaminathan
   * @created 12-11-2025
   * @classification Confidential
   */
  constructor(data) {
    this.sanityCheckInspectionId = data.id;
    this.purchaseOrderPartDetailId = data.fk_eqms_purchase_order_part_detail_id;
    this.supplyReferenceNumber = data.supply_reference_number;
    this.supplyReceived = data.supply_received;
    this.remarks = data.remarks;
    this.status = data.status;
    this.specResults = data.eqms_sanity_check_inspection_spec_results || [];
    this.supportingFiles = data.eqms_sanity_check_inspection_supporting_files || [];
  }

  /**
   * Transforms array of sanity check inspection records to response format
   * @description Groups inspections by purchase order with part details nested inside
   * @param {Array} data - Array of database records
   * @returns {Array} Transformed response array grouped by purchase order
   * @author Aruna Swaminathan
   * @created 18-11-2025
   * @classification Confidential
   */
  static getSanityCheckInspectionListResponseDTO(data) {
    if (!data || data.length === 0) {
      return [];
    }

    // Simplified transformation: Prisma already returns data grouped by PO -> Part Details -> Inspections
    // Direct mapping without Map overhead - O(nmk) complexity is inherent to the nested structure
    return data.map(purchaseOrder => {
      if (!purchaseOrder) return null;

      const vendor = purchaseOrder.eqms_vendors;
      // Explicit array validation before filter operations
      const partDetails = Array.isArray(purchaseOrder.eqms_purchase_order_part_detail)
        ? purchaseOrder.eqms_purchase_order_part_detail
        : [];

      // Flatten each inspection so each output object is a single inspection instance with part and PO info
      const transformedPartDetails = [];
      partDetails
        .filter(partDetail => partDetail !== null && partDetail !== undefined)
        .forEach(partDetail => {
          const inspections = Array.isArray(partDetail.eqms_sanity_check_inspection)
            ? partDetail.eqms_sanity_check_inspection
            : [];
          inspections
            .filter(inspection => inspection?.id)
            .forEach(inspection => {
              transformedPartDetails.push({
                purchase_order_part_detail_id: partDetail.id,
                quantity: partDetail.quantity,
                part_number: partDetail.eqms_part_lk?.part_number || null,
                sanity_check_inspection_id: inspection.id,
                supply_reference_number: inspection.supply_reference_number || null,
                supply_received: inspection.supply_received || null,
                remarks: inspection.remarks || null,
                status: inspection.status || null
              });
            });
        });

      return {
        purchase_order_id: purchaseOrder.id,
        purchase_order_number: purchaseOrder.po_number || null,
        purchase_order_date: purchaseOrder.po_date || null,
        vendor_id: vendor?.id || null,
        vendor_name: vendor?.encrypted_vendor_name || null,
        part_details: transformedPartDetails
      };
    }).filter(po => po !== null);
  }

  /**
   * Extracts part details from purchase order structure
   * @description Helper method to extract part details, vendor information, and related data
   * from purchase order structure when purchase_order_id and part_detail_id are provided
   * @param {Object} purchaseOrderData - Purchase order data with nested part detail
   * @returns {Object} Extracted part details data
   * @author Aruna Swaminathan
   * @created 18-11-2025
   * @classification Confidential
   */
  static extractPartDetailsFromPurchaseOrder(purchaseOrderData, partDetailId = null) {
    if (!purchaseOrderData) {
      return null;
    }

    // Extract part details array - handle both array and single object cases
    let partDetails = [];
    const partDetailData = purchaseOrderData.eqms_purchase_order_part_detail;
    if (Array.isArray(partDetailData)) {
      partDetails = partDetailData;
    } else if (partDetailData) {
      partDetails = [partDetailData];
    }
    
    const partDetail = partDetailId
      ? partDetails.find(pd => pd?.id === partDetailId)
      : partDetails[0];
    if (!partDetail) return null;

    const partLk = partDetail?.eqms_part_lk;
    const partCategory = partLk?.eqms_part_category;
    const partSubclass = partCategory?.eqms_part_category_subclass_lk;
    const partSubcategoryType = partSubclass?.eqms_part_subcategory_type_lk;
    const partType = partSubcategoryType?.eqms_part_category_type_lk;
    const billOfMaterials = partLk?.eqms_bill_of_materials || null;
    const vendor = purchaseOrderData?.eqms_vendors;

    return {
      partType: partType?.part_category_type || null,
      partSubClass: partSubclass?.part_category_subclass || null,
      orderQuantity: partDetail?.quantity || null,
      safetyCritical: billOfMaterials?.type || null,
      partCategorySubType: partSubcategoryType?.part_subcategory_type || null,
      partCategory: partCategory?.part_category_name || null,
      purchaseOrderId: purchaseOrderData?.id ?? null,
      poReferenceNumber: purchaseOrderData?.po_number ?? null,
      aql: partLk?.aql ?? null,
      vendorId: vendor?.id ?? null,
      vendorName: vendor?.encrypted_vendor_name ?? null,
      vendorTypeId: vendor?.eqms_vendor_type_lk?.ref_id ?? null,
      vendorType: vendor?.eqms_vendor_type_lk?.vendor_type ?? null,
      purchaseOrderPartDetailId: partDetail?.id ?? null
    };
  }

  /**
   * Transforms purchase order data to sanity check inspection response format
   * @description Transforms purchase order structure to inspection response format for read-only scenario
   * @param {Object} purchaseOrderData - Purchase order data with nested part detail
   * @returns {Object} Transformed response object
   * @author Aruna Swaminathan
   * @created 18-11-2025
   * @classification Confidential
   */
  static getSanityCheckInspectionFromPurchaseOrderResponseDTO(purchaseOrderData, partDetailId = null) {
    if (!purchaseOrderData) {
      return null;
    }

    const partDetailsData = this.extractPartDetailsFromPurchaseOrder(purchaseOrderData, partDetailId);

    if (!partDetailsData) {
      return null;
    }

    return {
      sanity_check_inspection_id: null,
      purchase_order_id: partDetailsData.purchaseOrderId,
      purchase_order_part_detail_id: partDetailsData.purchaseOrderPartDetailId,
      supply_reference_number: null,
      supply_received: null,
      remarks: null,
      status: null,
      part_type: partDetailsData.partType,
      part_sub_class: partDetailsData.partSubClass,
      order_quantity: partDetailsData.orderQuantity,
      safety_critical: partDetailsData.safetyCritical,
      part_category_sub_type: partDetailsData.partCategorySubType,
      part_category: partDetailsData.partCategory,
      po_reference_number: partDetailsData.poReferenceNumber,
      po_number: partDetailsData.poReferenceNumber, // Alias for po_reference_number
      aql: partDetailsData.aql,
      vendor_id: partDetailsData.vendorId,
      vendor_name: partDetailsData.vendorName, // Will be decrypted in service layer
      vendor_type_id: partDetailsData.vendorTypeId,
      vendor_type: partDetailsData.vendorType,
      spec_results: [],
      supporting_files: []
    };
  }

  /**
   * Transforms single sanity check inspection record with details to response format
   * @param {Array} data - Array containing single database record with relations
   * @param {Object=} partDetailsData - Optional part details data from purchase order and part number
   * @returns {Object} Transformed response object
   * @author Aruna Swaminathan
   * @created 18-11-2025
   * @classification Confidential
   */
  /**
   * Builds checklist details map from purchase order checklists
   * @description Helper method to extract and map checklist details
   * @private
   * @param {Array} checklists - Array of checklist objects
   * @returns {Map} Map of checklist detail ID to detail data
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  /**
   * Helper method to resolve group lookup from detail or applicable group
   * @description Extracts group_lk from detail's applicable_group relation or falls back to parent applicableGroup
   * @private
   * @param {Object} detail - Detail object
   * @param {Object} groupLk - Group lookup from parent applicableGroup
   * @returns {Object|null} Group lookup object or null
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static resolveGroupLookup(detail, groupLk) {
    return detail.eqms_sanity_spec_checklist_applicable_group?.eqms_sanity_spec_checklist_group_lk || groupLk;
  }

  /**
   * Helper method to create checklist detail entry
   * @description Creates a checklist detail entry object
   * @private
   * @param {number} detailId - Detail ID
   * @param {Object} detail - Detail object
   * @param {Object|null} detailGroupLk - Group lookup object
   * @param {Object|null} applicableGroup - Applicable group object with id and display_order
   * @returns {Object} Checklist detail entry
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static createChecklistDetailEntry(detailId, detail, detailGroupLk, applicableGroup = null) {
    return {
      spec_result_id: null,
      specification_detail_id: detailId,
      observation: null,
      verification_result_id: null,
      status: null,
      group_id: detailGroupLk?.id || null,
      group_name: detailGroupLk?.group_name || null,
      applicable_group_id: applicableGroup?.id || null,
      applicable_group_display_order: applicableGroup?.display_order || null,
      specification: detail.specification || null,
      display_order: detail.display_order || null
    };
  }

  /**
   * Helper method to process details from an applicable group
   * @description Processes details from an applicable group and adds them to the map
   * @private
   * @param {Map} checklistDetailsMap - Map to store checklist details
   * @param {Array} details - Array of detail objects
   * @param {Object|null} groupLk - Group lookup from parent applicableGroup
   * @param {Object|null} applicableGroup - Applicable group object with id and display_order
   * @returns {void}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static processApplicableGroupDetails(checklistDetailsMap, details, groupLk, applicableGroup = null) {
    for (const detail of details) {
      if (!detail) continue;
      
      const detailId = detail.id;
      if (checklistDetailsMap.has(detailId)) continue;
      
      const detailGroupLk = this.resolveGroupLookup(detail, groupLk);
      const entry = this.createChecklistDetailEntry(detailId, detail, detailGroupLk, applicableGroup);
      checklistDetailsMap.set(detailId, entry);
    }
  }

  static buildChecklistDetailsMap(checklists) {
    const checklistDetailsMap = new Map();
    
    for (const checklist of checklists) {
      const applicableGroups = checklist.eqms_sanity_spec_checklist_applicable_group || [];
      
      for (const applicableGroup of applicableGroups) {
        if (!applicableGroup) continue;
        
        const groupLk = applicableGroup.eqms_sanity_spec_checklist_group_lk;
        const details = applicableGroup.eqms_sanity_spec_checklist_detail || [];
        const applicableGroupInfo = {
          id: applicableGroup.id || null,
          display_order: applicableGroup.display_order || null
        };
        this.processApplicableGroupDetails(checklistDetailsMap, details, groupLk, applicableGroupInfo);
      }
    }
    
    return checklistDetailsMap;
  }

  /**
   * Updates group information on an existing spec result entry
   * @description Helper method to update group-related fields on existing entry
   * @private
   * @param {Object} existing - Existing checklist detail entry
   * @param {Object|null} groupLk - Group lookup object
   * @param {Object|null} applicableGroup - Applicable group object
   * @returns {void}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static updateGroupInfoOnExisting(existing, groupLk, applicableGroup) {
    if (groupLk) {
      existing.group_id = groupLk.id || existing.group_id;
      existing.group_name = groupLk.group_name || existing.group_name;
    }
    if (applicableGroup) {
      existing.applicable_group_id = applicableGroup.id || existing.applicable_group_id;
      existing.applicable_group_display_order = applicableGroup.display_order !== undefined 
        ? applicableGroup.display_order 
        : existing.applicable_group_display_order;
    }
  }

  /**
   * Updates an existing spec result entry with inspection data
   * @description Helper method to update existing entry with spec result data
   * @private
   * @param {Object} existing - Existing checklist detail entry
   * @param {Object} spec - Inspection spec result object
   * @param {Object} specDetail - Specification detail object
   * @param {Object|null} groupLk - Group lookup object
   * @param {Object|null} applicableGroup - Applicable group object
   * @returns {void}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static updateExistingSpecResult(existing, spec, specDetail, groupLk, applicableGroup) {
    existing.spec_result_id = spec.id;
    existing.observation = spec.observation || null;
    existing.verification_result_id = spec.fk_eqms_verification_result_lk_id || null;
    existing.status = spec.status || null;
    
    this.updateGroupInfoOnExisting(existing, groupLk, applicableGroup);
    
    if (specDetail?.specification) {
      existing.specification = specDetail.specification;
    }
    if (specDetail?.display_order !== undefined) {
      existing.display_order = specDetail.display_order;
    }
  }

  /**
   * Creates a new spec result entry from inspection data
   * @description Helper method to create new entry from spec result data
   * @private
   * @param {number} detailId - Detail ID
   * @param {Object} spec - Inspection spec result object
   * @param {Object} specDetail - Specification detail object
   * @param {Object|null} groupLk - Group lookup object
   * @param {Object|null} applicableGroup - Applicable group object
   * @returns {Object} New checklist detail entry
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static createNewSpecResult(detailId, spec, specDetail, groupLk, applicableGroup) {
    return {
      spec_result_id: spec.id,
      specification_detail_id: detailId,
      observation: spec.observation || null,
      verification_result_id: spec.fk_eqms_verification_result_lk_id || null,
      status: spec.status || null,
      group_id: groupLk?.id || null,
      group_name: groupLk?.group_name || null,
      applicable_group_id: applicableGroup?.id || null,
      applicable_group_display_order: applicableGroup?.display_order || null,
      specification: specDetail?.specification || null,
      display_order: specDetail?.display_order || null
    };
  }

  /**
   * Merges inspection spec results into checklist details map
   * @description Helper method to merge inspection results with checklist details
   * @private
   * @param {Map} checklistDetailsMap - Map of checklist details
   * @param {Array} inspectionSpecResults - Array of inspection spec results
   * @returns {void}
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static mergeInspectionSpecResults(checklistDetailsMap, inspectionSpecResults) {
    for (const spec of inspectionSpecResults) {
      const detailId = spec.fk_eqms_sanity_spec_checklist_detail_id;
      const specDetail = spec.eqms_sanity_spec_checklist_detail;
      // Access group_lk and applicable_group through applicable_group relation
      const applicableGroup = specDetail?.eqms_sanity_spec_checklist_applicable_group;
      const groupLk = applicableGroup?.eqms_sanity_spec_checklist_group_lk;
      
      if (checklistDetailsMap.has(detailId)) {
        const existing = checklistDetailsMap.get(detailId);
        this.updateExistingSpecResult(existing, spec, specDetail, groupLk, applicableGroup);
      } else {
        const newEntry = this.createNewSpecResult(detailId, spec, specDetail, groupLk, applicableGroup);
        checklistDetailsMap.set(detailId, newEntry);
      }
    }
  }

  /**
   * Extracts inspection basic data
   * @description Helper method to extract basic inspection fields
   * @private
   * @param {Object} inspection - Inspection object
   * @returns {Object} Object with inspection basic data
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static extractInspectionBasicData(inspection) {
    if (!inspection) {
      return {
        inspectionIdValue: null,
        supplyReferenceNumber: null,
        supplyReceived: null,
        remarks: null,
        status: null
      };
    }

    return {
      inspectionIdValue: inspection.id,
      supplyReferenceNumber: inspection.supply_reference_number || null,
      supplyReceived: inspection.supply_received || null,
      remarks: inspection.remarks || null,
      status: inspection.status || null
    };
  }

  /**
   * Extracts supporting files from inspection
   * @description Helper method to transform supporting files
   * @private
   * @param {Object} inspection - Inspection object
   * @returns {Array} Array of supporting file objects
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static extractSupportingFiles(inspection) {
    if (!inspection) {
      return [];
    }

    const inspectionFiles = inspection.eqms_sanity_check_inspection_supporting_files || [];
    return inspectionFiles.map(file => ({
      file_id: file.fk_eqms_file_id,
      status: file.status
    }));
  }

  /**
   * Groups and sorts spec results by group hierarchy with display order
   * @description Helper method to group specification results by groups and sort by display order
   * @private
   * @param {Map} checklistDetailsMap - Map of checklist details
   * @returns {Array} Sorted array of grouped spec results
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static groupSpecResultsByHierarchy(checklistDetailsMap) {
    // Group specifications by applicable group
    const groupMap = new Map();
    
    for (const detail of checklistDetailsMap.values()) {
      const groupKey = detail.applicable_group_id || detail.group_id || 'ungrouped';
      
      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          applicable_group_id: detail.applicable_group_id || null,
          group_id: detail.group_id || null,
          group_name: detail.group_name || null,
          applicable_group_display_order: detail.applicable_group_display_order || null,
          specification_details: []
        });
      }
      
      const group = groupMap.get(groupKey);
      group.specification_details.push({
        spec_result_id: detail.spec_result_id,
        specification_detail_id: detail.specification_detail_id,
        observation: detail.observation,
        verification_result_id: detail.verification_result_id,
        status: detail.status,
        specification: detail.specification,
        display_order: detail.display_order
      });
    }
    
    // Convert to array and sort groups by applicable_group_display_order, then by group_id
    const groupedArray = Array.from(groupMap.values()).sort((firstGroupItem, secondGroupItem) => {
      const firstGroupOrder = this.resolveSortOrder(firstGroupItem.applicable_group_display_order);
      const secondGroupOrder = this.resolveSortOrder(secondGroupItem.applicable_group_display_order);

      if (firstGroupOrder !== secondGroupOrder) {
        return firstGroupOrder - secondGroupOrder;
      }

      const firstGroupId = this.resolveSortOrder(firstGroupItem.group_id);
      const secondGroupId = this.resolveSortOrder(secondGroupItem.group_id);

      return firstGroupId - secondGroupId;
    });
    
    // Sort specification_details within each group by display_order
    for (const groupedSpec of groupedArray) {
      groupedSpec.specification_details.sort((firstDetail, secondDetail) => {
        const firstDetailOrder = this.resolveSortOrder(firstDetail.display_order);
        const secondDetailOrder = this.resolveSortOrder(secondDetail.display_order);
        return firstDetailOrder - secondDetailOrder;
      });
    }
    
    return groupedArray;
  }

  /**
   * Resolves numeric sort order with default fallback
   * @description Returns provided numeric value or ZERO index constant for undefined/null values
   * @private
   * @param {number|null|undefined} value - Value to evaluate
   * @returns {number} Numeric value suitable for sorting
   * @author Aravind Sekar
   * @created 15-10-2025
   * @classification Confidential
   */
  static resolveSortOrder(value) {
    return value !== null && value !== undefined ? value : ZERO;
  }

  static getSanityCheckInspectionByIdResponseDTO(data, partDetailsData = null, partDetailId = null, inspectionId = null) {
    if (!data || data.length === 0) {
      return null;
    }

    const purchaseOrder = data[ZERO];
    if (!purchaseOrder) return null;

    const partDetails = purchaseOrder.eqms_purchase_order_part_detail || [];
    const partDetail = partDetailId
      ? partDetails.find(pd => pd?.id === partDetailId)
      : partDetails[0];
    if (!partDetail) return null;

    const inspections = partDetail.eqms_sanity_check_inspection || [];
    const inspection = inspectionId
      ? inspections.find(ins => ins?.id === inspectionId)
      : inspections[0];

    const sourceData = partDetailsData || this.extractPartDetailsFromPurchaseOrder(
      { ...purchaseOrder, eqms_purchase_order_part_detail: partDetail },
      partDetail?.id
    );
    if (!sourceData) return null;

    // Build checklist details map from purchase order
    const checklists = purchaseOrder.eqms_sanity_spec_checklist || [];
    const checklistDetailsMap = this.buildChecklistDetailsMap(checklists);

    // Extract inspection data if exists
    const inspectionData = this.extractInspectionBasicData(inspection);
    let specResults = [];
    let supportingFiles = [];

    if (inspection) {
      // Merge inspection spec results with checklist details
      const inspectionSpecResults = inspection.eqms_sanity_check_inspection_spec_results || [];
      this.mergeInspectionSpecResults(checklistDetailsMap, inspectionSpecResults);

      // Extract supporting files
      supportingFiles = this.extractSupportingFiles(inspection);
    }

    // Convert map to grouped array sorted by hierarchy and display order
    specResults = this.groupSpecResultsByHierarchy(checklistDetailsMap);

    // Return flat structure with all details at root level
    return {
      sanity_check_inspection_id: inspectionData.inspectionIdValue,
      purchase_order_id: sourceData.purchaseOrderId,
      purchase_order_part_detail_id: sourceData.purchaseOrderPartDetailId,
      supply_reference_number: inspectionData.supplyReferenceNumber,
      supply_received: inspectionData.supplyReceived,
      remarks: inspectionData.remarks,
      status: inspectionData.status,
      part_type: sourceData.partType,
      part_sub_class: sourceData.partSubClass,
      order_quantity: sourceData.orderQuantity,
      safety_critical: sourceData.safetyCritical,
      part_category_sub_type: sourceData.partCategorySubType,
      part_category: sourceData.partCategory,
      po_reference_number: sourceData.poReferenceNumber,
      po_number: sourceData.poReferenceNumber, // Alias for po_reference_number
      aql: sourceData.aql,
      vendor_id: sourceData.vendorId,
      vendor_name: sourceData.vendorName, // Will be decrypted in service layer
      vendor_type_id: sourceData.vendorTypeId,
      vendor_type: sourceData.vendorType,
      spec_results: specResults,
      supporting_files: supportingFiles // Will be replaced with DMS file documents in service
    };
  }
}
