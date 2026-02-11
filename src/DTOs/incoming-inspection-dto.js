/**
 * File Name: incoming-inspection-dto.js
 * Description: Data Transfer Objects for Incoming Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';
import commonConstants from '../constants/common-constants.js';

const {
  STATUS_VALUE: { ACTIVE },
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Request Data Transfer Object for Incoming Inspection
 * Transforms incoming request data into a standardized format
 * @class
 */
export class IncomingInspectionRequestDTO {
  /**
   * Constructor for IncomingInspectionRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.workFlowStatus = data.workflow_status;
    this.incomingInspectionId = data.incoming_inspection_id;
    this.purchaseOrderId = data.purchase_order_id;
    this.updatedBy = data.user_id;
    this.createdBy = data.user_id;
    this.rbacToken = data.rbac_token;
    this.authorization = data.authorization;
    this.roleId = data.role_id;
    this.userId = data.user_id;
  }

  /**
   * Transforms data for incoming inspection list request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Dinesh
   * @created 2026-01-12
   * @classification Confidential
   */
  static getIncomingInspectionListRequestDTO(data) {
    const instanceObj = new IncomingInspectionRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      workFlowStatus: instanceObj.workFlowStatus,
      status: safeParseInt(data.status),
      rbacToken: instanceObj.rbacToken,
      authorization: instanceObj.authorization,
      roleId: safeParseInt(instanceObj.roleId),
      userId: safeParseInt(instanceObj.userId)
    };
  }

  /**
   * Transforms data for incoming inspection by ID request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  static getIncomingInspectionByPurchaseOrderIdRequestDTO(data) {
    const instanceObj = new IncomingInspectionRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      incomingInspectionId: safeParseInt(instanceObj.incomingInspectionId),
      purchaseOrderId: safeParseInt(instanceObj.purchaseOrderId),
      rbacToken: instanceObj.rbacToken,
      authorization: instanceObj.authorization,
      roleId: safeParseInt(instanceObj.roleId),
      userId: safeParseInt(instanceObj.userId)
    };
  }
}

/**
 * Response Data Transfer Object for Incoming Inspection
 * Transforms database records into a standardized response format
 * @class
 */
export class IncomingInspectionResponseDTO {
  /**
   * Constructor for IncomingInspectionResponseDTO
   * @param {Object} data - Database record data
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  constructor(data) {
    this.incomingInspectionId = data.id;
    this.purchaseOrderNumber = data.po_number || null;
    this.purchaseOrderDate =
      IncomingInspectionResponseDTO.formatDate(data.po_date) || null;
    this.vendorType =
      data.eqms_vendors?.eqms_vendor_type_lk?.vendor_type ?? null;
    this.vendorName = data.eqms_vendors?.encrypted_vendor_name ?? null;
    this.partDetails = data.eqms_goods_inward ?? [];
  }

  /**
   * Formats date to YYYY-MM-DD format
   * @param {Date|string} date - Date to format
   * @returns {string|null} Formatted date string or null if invalid
   */
  static formatDate(date) {
    if (!date) {
      return null;
    }
    const d = new Date(date);
    // Check if date is invalid
    if (isNaN(d.getTime())) {
      return null;
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Transforms database record for incoming inspection list response
   * @param {Array<Object>} data - Array containing database records
   * @returns {Array<Object>} Transformed response array
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  static getIncomingInspectionListResponseDTO(data) {
    if (!data || data.length === ZERO) {
      return [];
    }

    return data.flatMap((item) => {
      const purchaseOrderNumber =
        item.eqms_goods_inward_detail?.eqms_sanity_check_inspection
          ?.eqms_purchase_order_part_detail?.eqms_purchase_order?.po_number ??
        null;
      const partNumber =
        item.eqms_goods_inward_detail?.eqms_sanity_check_inspection
          ?.eqms_purchase_order_part_detail?.eqms_part_lk?.part_number ?? null;

      // If there are no results, return one record with null result id
      if (
        !item.eqms_incoming_inspection_results ||
        item.eqms_incoming_inspection_results.length === ZERO
      ) {
        return [
          {
            incoming_inspection_id: item.id ?? null,
            purchase_order_number: purchaseOrderNumber,
            part_number: partNumber,
            incoming_inspection_results_id: null
          }
        ];
      }

      // Return one record per result
      return item.eqms_incoming_inspection_results.map((result) => ({
        incoming_inspection_id: item.id ?? null,
        purchase_order_number: purchaseOrderNumber,
        part_number: partNumber,
        incoming_inspection_results_id: result.id ?? null
      }));
    });
  }

  /**
   * Transforms database record for incoming inspection by ID response
   * @param {Array<Object>} data - Array containing database records
   * @returns {Array<Object>} Transformed response array
   * @author Esakkiraja
   * @created 2025-11-04
   * @classification Confidential
   */
  static getIncomingInspectionByPurchaseOrderIdResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new IncomingInspectionResponseDTO(item);
      return {
        purchase_order_number: instanceObj.purchaseOrderNumber ?? null,
        purchase_order_date: instanceObj.purchaseOrderDate ?? null,
        vendor_type: instanceObj.vendorType ?? null,
        vendor_name: instanceObj.vendorName ?? null,
        part_details:
          instanceObj.partDetails?.flatMap((detail) => {
            if (!detail?.eqms_goods_inward_detail) {
              return [];
            }
            return detail.eqms_goods_inward_detail.map((goodsInwardDetail) => ({
              goods_inward_detail_id: goodsInwardDetail?.id ?? null,
              part_id:
                goodsInwardDetail?.eqms_sanity_check_inspection
                  ?.eqms_purchase_order_part_detail?.eqms_part_lk?.id ?? null,
              part_number:
                goodsInwardDetail?.eqms_sanity_check_inspection
                  ?.eqms_purchase_order_part_detail?.eqms_part_lk
                  ?.part_number ?? null,
              quantity: goodsInwardDetail?.received_quantity ?? null,
              safety_critical:
                goodsInwardDetail?.eqms_sanity_check_inspection
                  ?.eqms_purchase_order_part_detail?.eqms_part_lk
                  ?.type ?? null,
              batch_unit:
                goodsInwardDetail?.eqms_sanity_check_inspection
                  ?.eqms_purchase_order_part_detail?.eqms_part_lk
                  ?.eqms_bom_assembly_parts?.eqms_bom_assembly_part_details
                  ?.eqms_part_quantity_type_lk
                  ?.part_quantity_type ?? null,
              aql:
                goodsInwardDetail?.eqms_sanity_check_inspection
                  ?.eqms_purchase_order_part_detail?.eqms_part_lk
                  ?.aql ?? null,
              hardware_software:
                goodsInwardDetail?.eqms_sanity_check_inspection
                  ?.eqms_purchase_order_part_detail?.eqms_part_lk
                  ?.eqms_bom_assembly_parts?.eqms_bom_assembly_part_details
                  ?.eqms_part_component_type_lk
                  ?.part_component_type ?? null,
              status: goodsInwardDetail?.status ?? null
          }));
        }) ?? []
      };
    });
  }
}
