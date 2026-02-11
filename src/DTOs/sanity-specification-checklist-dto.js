/**
 * File Name: sanity-specification-checklist-dto.js
 * Description: Data Transfer Objects for Sanity Specification Checklist module
 * @author  Dinesh
 * @created 11-11-2025
 * @confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';
import numbers from '../constants/number-constants.js';

const { ZERO } = numbers;

/**
 * Request Data Transfer Object for Sanity Specification Checklist
 * Transforms incoming request data into a standardized format
 * @class
 */
export class SanitySpecChecklistRequestDTO {
  /**
   * Constructor for SanitySpecChecklistRequestDTO
   * @param {Object} data - Raw request data
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.entityId = data.entity_id;
    this.roleId = data.role_id;
    this.purchaseOrderId = data.purchase_order_id;
    this.statusId = data.status_id;
    this.sanitySpecChecklistId = data.sanity_specification_checklist_id;
    this.specifications = data.specification;
    this.status = data.status;
    this.createdBy = data.created_by;
    this.modifiedBy = data.modified_by;
    this.userId = data.user_id;
    this.authorization = data.authorization;
    this.rbacToken = data.rbac_token;
  }

  /**
   * @description Transforms data for sanity spec checklist list request
   * @param {Object} data - Raw request data (includes query params)
   * @returns {Object} Transformed request object
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static getSanitySpecChecklistListRequestDTO(data) {
    const instanceObj = new SanitySpecChecklistRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      purchaseOrderId: instanceObj.purchaseOrderId
        ? safeParseInt(instanceObj.purchaseOrderId)
        : null,
      status: instanceObj.status ? safeParseInt(instanceObj.status) : null
    };
  }

  /**
   * @description Transforms data for sanity spec checklist by ID request
   * @param {Object} data - Raw request data (includes params and query)
   * @returns {Object} Transformed request object
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static getSanitySpecChecklistByIdRequestDTO(data) {
    const instanceObj = new SanitySpecChecklistRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      sanitySpecChecklistId: safeParseInt(instanceObj.sanitySpecChecklistId),
      purchaseOrderId: instanceObj.purchaseOrderId
        ? safeParseInt(instanceObj.purchaseOrderId)
        : null,
      userId: safeParseInt(instanceObj.userId),
      authorization: instanceObj.authorization,
      rbacToken: instanceObj.rbacToken,
      roleId: safeParseInt(instanceObj.roleId)
    };
  }

  /**
   * @description Transforms data for sanity spec checklist upsert request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static upsertSanitySpecChecklistRequestDTO(data) {
    const instanceObj = new SanitySpecChecklistRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      entityId: instanceObj.entityId ? safeParseInt(instanceObj.entityId) : null,
      purchaseOrderId: safeParseInt(instanceObj.purchaseOrderId),
      statusId: safeParseInt(instanceObj.statusId),
      specifications: instanceObj.specifications || [],
      createdBy: safeParseInt(instanceObj.createdBy),
      modifiedBy: safeParseInt(instanceObj.modifiedBy),
      roleId: safeParseInt(instanceObj.roleId),
      authorization: instanceObj.authorization,
      rbacToken: instanceObj.rbacToken
    };
  }

  /**
   * @description Transforms data for sanity spec checklist group dropdown request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static getSanitySpecChecklistGroupDropdownRequestDTO(data) {
    const instanceObj = new SanitySpecChecklistRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      status: instanceObj.status ? safeParseInt(instanceObj.status) : null
    };
  }
}

/**
 * Response Data Transfer Object for Sanity Specification Checklist
 * Transforms database records into a standardized flat map response format
 * @class
 */
export class SanitySpecChecklistResponseDTO {
  /**
   * @description Transforms database records for sanity spec checklist list response (flat map)
   * @param {Array<Object>} data - Array of database records
   * @returns {Array<Object>} Transformed flat map response array
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static getSanitySpecChecklistListResponseDTO(data) {
    return data.map(item => ({
      sanity_specification_checklist_id: item.id,
      product_order_id: item.fk_eqms_purchase_order_id,
      vendor_type: item.eqms_purchase_order?.eqms_vendors?.eqms_vendor_type_lk?.vendor_type || null,
      vendor_name: item.eqms_purchase_order?.eqms_vendors?.encrypted_vendor_name || null,
      status_id: item.fk_eqms_status_lk_id,
      product_order_number: item.eqms_purchase_order?.po_number || null,
      puchase_order_date: item.eqms_purchase_order?.po_date || null
    }));
  }

  /**
   * @description Transforms database records for sanity spec checklist by ID response
   * into hierarchical structure grouped by applicable groups
   * @param {Array<Object>} data - Array containing database records
   * @returns {Array<Object>} Transformed hierarchical response array
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static getSanitySpecChecklistByIdResponseDTO(data) {
    const result = [];
    for (const po of data) {
      const poId = po.id || null;
      const poDate = po.po_date || null;
      const poNumber = po.po_number || null;
      const vendorId = po.eqms_vendors?.id || null;
      const vendorName = po.eqms_vendors?.encrypted_vendor_name || null;
      const vendorTypeId = po.eqms_vendors?.eqms_vendor_type_lk?.ref_id || null;
      const vendorType = po.eqms_vendors?.eqms_vendor_type_lk?.vendor_type || null;

      const checklists = po?.eqms_sanity_spec_checklist || [];
      const groupedSpecifications = [];
      for (const checklist of checklists) {
        const applicableGroups = checklist?.eqms_sanity_spec_checklist_applicable_group || [];
        for (const applicableGroup of applicableGroups) {
          const groupLk = applicableGroup?.eqms_sanity_spec_checklist_group_lk || {};
          const details = applicableGroup?.eqms_sanity_spec_checklist_detail || [];

          const specification_details = details.map(detail => ({
            specification_detail_id: detail.id || null,
            status_id:
              detail.fk_eqms_status_lk_id !== undefined ? detail.fk_eqms_status_lk_id : null,
            status_name: detail.eqms_status_lk?.status_name || null,
            specification: detail.specification || null,
            specification_display_order: detail.display_order ?? null
          }));

          groupedSpecifications.push({
            applicable_group_id: applicableGroup.id || null,
            group_id: groupLk.ref_id || null,
            group_value: groupLk.group_name || null,
            applicable_group_display_order: applicableGroup.display_order ?? null,
            specification_details
          });
        }
      }

      result.push({
        sanity_specification_checklist_id: checklists?.[ZERO]?.id || null,
        status_id: checklists?.[ZERO]?.fk_eqms_status_lk_id || null,
        purchase_order_id: poId,
        purchase_order_date: poDate,
        purchase_order_number: poNumber,
        vendor_id: vendorId,
        vendor_name: vendorName,
        vendor_type_id: vendorTypeId,
        vendor_type: vendorType,
        specifications: groupedSpecifications
      });
    }

    return result;
  }

  /**
   * @description Alias to support repository call from purchase order join
   * @param {Array<Object>} data - Array of purchase order objects with nested checklist
   * @returns {Array<Object>} Transformed grouped response
   */
  static getSanitySpecChecklistByIdFromPoResponseDTO(data) {
    return SanitySpecChecklistResponseDTO.getSanitySpecChecklistByIdResponseDTO(data);
  }

  /**
   * @description Transforms database records for sanity spec checklist group dropdown response
   * @param {Array<Object>} data - Array of database records
   * @returns {Array<Object>} Transformed response array
   * @author  Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  static getSanitySpecChecklistGroupDropdownResponseDTO(data) {
    return data.map(item => ({
      group_id: item.ref_id,
      group_name: item.group_name,
      status: item.status
    }));
  }
}