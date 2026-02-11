/**
 * File Name: goods-inward-dto.js
 * Description: Data Transfer Objects for Goods Inward module
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

/**
 * Request Data Transfer Object for Goods Inward
 * Transforms incoming request data into a standardized format
 * @class
 */
export class GoodsInwardRequestDTO {
  /**
   * Constructor for GoodsInwardRequestDTO
   * @param {Object} data - Raw request data
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.goodsInwardId = data.goods_inward_id;
    this.status = data.status;
    this.updatedBy = data.user_id;
    this.createdBy = data.user_id;
    this.rbacToken = data.rbac_token;
    this.authorization = data.authorization;
    this.roleId = data.role_id;
    this.userId = data.user_id;
  }

  /**
   * Transforms data for goods inward list request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  static getGoodsInwardListRequestDTO(data) {
    const instanceObj = new GoodsInwardRequestDTO(data);
    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      statusId:
        data.status_id !== undefined && data.status_id !== null ? parseInt(data.status_id) : null
    };
  }

  /**
   * Transforms data for goods inward by ID request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  static getGoodsInwardListByIdRequestDTO(data) {
    const instanceObj = new GoodsInwardRequestDTO(data);
    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      goodsInwardId: parseInt(instanceObj.goodsInwardId),
      rbacToken: instanceObj.rbacToken,
      authorization: instanceObj.authorization,
      roleId: parseInt(instanceObj.roleId),
      userId: parseInt(instanceObj.userId)
    };
  }

  /**
   * Transforms data for goods inward delete (soft delete) request
   * Description: Coerces headers and params into typed payload.
   * Payload (passed in params/headers):
   *  - tenant_key (header): number
   *  - org_id (header): number
   *  - goods_inward_id (param): number
   *  - user_id (from claims): number
   * Author: Jaswanth Kumar
   * Created Date: 2025-11-12
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   */
  static getGoodsInwardDeleteRequestDTO(data) {
    const instanceObj = new GoodsInwardRequestDTO(data);
    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      goodsInwardId: parseInt(instanceObj.goodsInwardId),
      user_id: parseInt(data.user_id)
    };
  }

  /**
   * Transforms data for goods inward upsert request
   * @param {Object} data - Raw request data from headers and body
   * @returns {Object} Transformed request object
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  static getGoodsInwardUpsertRequestDTO(data) {
    const instanceObj = new GoodsInwardRequestDTO(data);
    const goodsInwardDetails = (data.goods_inward_details || []).map(detail => ({
      goodsInwardDetailsId:
        detail.goods_inward_details_id !== null && detail.goods_inward_details_id !== undefined
          ? parseInt(detail.goods_inward_details_id)
          : null,
      sanityInspectionId:
        detail.sanity_check_inspection_id !== null &&
        detail.sanity_check_inspection_id !== undefined
          ? parseInt(detail.sanity_check_inspection_id)
          : null,
      receivedQuantity: Number(detail.received_quantity)
    }));

    // Use received_date exactly as sent by the client (no normalization)
    const receivedDate = data.received_date;

    return {
      tenantKey: parseInt(instanceObj.tenantKey),
      organizationId: parseInt(instanceObj.organizationId),
      roleId: instanceObj.roleId ? parseInt(instanceObj.roleId) : null,
      userId: instanceObj.userId ? parseInt(instanceObj.userId) : null,
      rbacToken: instanceObj.rbacToken,
      authorization: instanceObj.authorization,
      goodsInwardId: instanceObj.goodsInwardId ? parseInt(instanceObj.goodsInwardId) : null,
      purchaseOrderId:
        data.purchase_order_id !== undefined && data.purchase_order_id !== null
          ? parseInt(data.purchase_order_id)
          : null,
      receivedDate,
      statusId:
        data.status_id !== null && data.status_id !== undefined ? parseInt(data.status_id) : null,
      goodsInwardDetails,
      createdBy: parseInt(instanceObj.createdBy),
      updatedBy: parseInt(instanceObj.updatedBy)
    };
  }
}

/**
 * Response Data Transfer Object for Goods Inward
 * Transforms database records into a standardized response format
 * @class
 */
export class GoodsInwardResponseDTO {
  /**
   * Constructor for GoodsInwardResponseDTO
   * @param {Object} data - Database record data
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  constructor(data) {
    this.goodsInwardId = data.id;
    this.vendorId =
      data.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.eqms_vendors?.id || null;
    this.vendorTypeId =
      data.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.eqms_vendors?.fk_eqms_vendor_type_lk_id || null;
    this.vendorType =
      data.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.eqms_vendors?.eqms_vendor_type_lk?.vendor_type || null;
    this.vendorName =
      data.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.eqms_vendors?.encrypted_vendor_name || null;
    this.supplyReferenceNumber = data.eqms_sanity_check_inspection?.supply_reference_number || null;
    this.purchaseOrderNumber =
      data.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.po_number || null;
    this.purchaseOrderDate =
      data.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail?.eqms_purchase_order
        ?.po_date || null;
    this.purchaseOrderPartDetails = [];
    this.receivedDate = data.received_date;
    this.status = data.status;
    this.goodsInwardDetails = data.eqms_goods_inward_detail || [];
    this.statusLookup = data.fk_eqms_status_lk_id;
    this.sanityInspectionId =
      data.fk_eqms_sanity_check_inspection_id ?? data.eqms_sanity_check_inspection?.id ?? null;
  }

  /**
   * Transforms database records for goods inward list response
   * @param {Array<Object>} data - Array of database records
   * @returns {Array<Object>} Transformed response array
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  static getGoodsInwardListResponseDTO(data) {
    return data.map(item => {
      const purchaseOrderDateISO = item?.eqms_purchase_order?.po_date
        ? new Date(item.eqms_purchase_order.po_date).toISOString()
        : '';
      return {
        goods_inward_id: item?.id ?? null,
        vendor_name: item?.eqms_purchase_order?.eqms_vendors?.encrypted_vendor_name ?? null,
        purchase_order_number: item?.eqms_purchase_order?.po_number ?? null,
        purchase_order_date: purchaseOrderDateISO,
        received_date: item?.received_date ?? null,
        status_id: item?.eqms_status_lk?.ref_id ?? item?.fk_eqms_status_lk_id ?? null,
        status_name: item?.eqms_status_lk?.status_name ?? null
      };
    });
  }

  /**
   * Transforms database record for goods inward by ID response
   * @param {Array<Object>} data - Array containing single database record
   * @returns {Array<Object>} Transformed response array
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  static getGoodsInwardByIdResponseDTO(data) {
    if (!data || data.length === 0) {
      return [];
    }

    const mapGoodsInwardDetail = detail => {
      const detSanity = detail?.eqms_sanity_check_inspection || null;
      const purchaseOrderPartDetail = detSanity?.eqms_purchase_order_part_detail || null;
      const partObj = purchaseOrderPartDetail?.eqms_part_lk || null;
      return {
        goods_inward_detail_id: detail.id ?? null,
        purchase_order_part_detail_id:
          purchaseOrderPartDetail?.id ?? detail?.fk_eqms_purchase_order_part_detail_id ?? null,
        part_lk: partObj?.ref_id ?? null,
        part_number: partObj?.part_number ?? null,
        po_quantity: purchaseOrderPartDetail?.quantity ?? null,
        received_quantity: detail.received_quantity ?? null,
        sanity_check_inspection_id:
          detail?.fk_eqms_sanity_check_inspection_id ?? detSanity?.id ?? null,
        sanity_inspection_status: null, //temporarily it is set to null until workflow is implemented
        supply_reference_number: detSanity?.supply_reference_number ?? null
      };
    };

    return data.map(item => ({
      goods_inward_id: item?.id ?? null,
      vendor_type_id: item?.eqms_purchase_order?.eqms_vendors?.fk_eqms_vendor_type_lk_id ?? null,
      vendor_id: item?.eqms_purchase_order?.eqms_vendors?.id ?? null,
      vendor_name: item?.eqms_purchase_order?.eqms_vendors?.encrypted_vendor_name ?? null,
      vendor_type:
        item?.eqms_purchase_order?.eqms_vendors?.eqms_vendor_type_lk?.vendor_type ?? null,
      purchase_order_id: item?.eqms_purchase_order?.id ?? null,
      purchase_order_number: item?.eqms_purchase_order?.po_number ?? null,
      purchase_order_date: item?.eqms_purchase_order?.po_date
        ? new Date(item.eqms_purchase_order.po_date).toISOString()
        : '',
      received_date: item?.received_date ? new Date(item.received_date).toISOString() : '',
      status_id: item?.eqms_status_lk?.ref_id ?? item?.fk_eqms_status_lk_id ?? null,
      status_name: item?.eqms_status_lk?.status_name ?? null,
      goods_inward_details: Array.isArray(item?.eqms_goods_inward_detail)
        ? item.eqms_goods_inward_detail
          .filter(detail => detail?.eqms_sanity_check_inspection !== null)
          .map(mapGoodsInwardDetail)
        : []
    }));
  }

  /**
   * Transforms database record for goods inward upsert response
   * @param {Object} data - Database record
   * @returns {Object} Transformed response object
   * @author Venkata Surya
   * @created 2025-10-29
   * @classification Confidential
   */
  static getGoodsInwardUpsertResponseDTO(data) {
    if (!data) {
      return {};
    }

    const instanceObj = new GoodsInwardResponseDTO(data);

    // Format received_date in ISO format (empty string if null)
    const receivedDateISO = instanceObj.receivedDate
      ? new Date(instanceObj.receivedDate).toISOString()
      : '';

    // Map goods inward details
    const goodsInwardDetails = (instanceObj.goodsInwardDetails || []).map(detail => {
      return {
        goods_inward_detail_id: detail.id || null,
        purchase_order_part_detail_id: detail.fk_eqms_purchase_order_part_detail_id || null,
        received_quantity: detail.received_quantity || null,
        goods_status: detail.status || null
      };
    });

    return {
      goods_inward_id: instanceObj.goodsInwardId,
      vendor_id: instanceObj.vendorId,
      purchase_order_number: instanceObj.purchaseOrderNumber,
      received_date: receivedDateISO,
      status: instanceObj.status,
      goods_inward_details: goodsInwardDetails
    };
  }

  /**
   * Transforms goods inward ID to array format for upsert response
   * @param {number|null} goodsInwardId - The goods inward ID
   * @returns {Array<number>} Array containing the goods inward ID, or empty array if null
   * @author Jaswanth Kumar
   * @created 2025-12-XX
   * @classification Confidential
   */
  static getGoodsInwardIdArrayDTO(goodsInwardId) {
    if (goodsInwardId !== null && goodsInwardId !== undefined) {
      return [goodsInwardId];
    }
    return [];
  }
}
