/**
 * File Name: goods-inward-constants.js
 * Description: Constants for Goods Inward module
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'GOODS-INWARD',
  ACTION: {
    AUDIT: {
      VENDOR_GOODS_INWARD_LIST: 'Fetch goods inward list',
      VENDOR_GOODS_INWARD_LIST_BY_ID: 'Fetch goods inward by id',
      VENDOR_GOODS_INWARD_UPSERT: 'Upsert goods inward',
      VENDOR_GOODS_INWARD_DELETE: 'Delete goods inward'
    }
  },
  CONTROLLER_NAMES: {
    GET_GOODS_INWARD_LIST: 'getGoodsInwardList',
    GET_GOODS_INWARD_LIST_BY_ID: 'getGoodsInwardListById',
    UPSERT_GOODS_INWARD: 'upsertGoodsInward',
    DELETE_GOODS_INWARD: 'deleteGoodsInward'
  },
  SERVICE_NAMES: {
    FETCH_GOODS_INWARD_LIST: 'fetchGoodsInwardList',
    FETCH_GOODS_INWARD_LIST_BY_ID: 'fetchGoodsInwardListById',
    UPSERT_GOODS_INWARD: 'upsertGoodsInward',
    DELETE_GOODS_INWARD: 'deleteGoodsInward',
    GENERATE_GOODS_INWARD_RECORD: 'generateGoodsInwardRecord',
    VALIDATE_STATUS_ID: 'validateStatusId',
    VALIDATE_QUANTITY_RULES: 'validateQuantityRules',
    RUN_UPSERT_TRANSACTION: 'runUpsertTransaction',
    CLEAR_DRAFT_DATA: 'clearDraftData',
    GET_SANITY_IDS: 'getSanityIds',
    COMPUTE_INCOMING_TOTALS: 'computeIncomingTotals',
    ENFORCE_QUANTITY_LIMITS: 'enforceQuantityLimits',
    LOG_QUANTITY_CHECK: 'logQuantityCheck'
  },
  LOG_MESSAGES: {
    GOODS_INWARD_RECORD_GENERATION_SUCCESS:
      'Goods Inward record generation triggered successfully'
  },
  REPO_NAMES: {
    FIND_GOODS_INWARD_LIST: 'findGoodsInwardList',
    FIND_GOODS_INWARD_LIST_BY_ID: 'findGoodsInwardListById',
    UPSERT_GOODS_INWARD: 'upsertGoodsInward',
    DELETE_GOODS_INWARD: 'deleteGoodsInward',
    FIND_GOODS_INWARD_BY_ID: 'findGoodsInwardById',
    FIND_PURCHASE_ORDER_BY_ID: 'findPurchaseOrderById',
    FIND_STATUS_BY_REF_ID: 'findStatusByRefId',
    FIND_ALLOWED_QUANTITIES_BY_SANITY_IDS: 'findAllowedQuantitiesBySanityIds',
    SUM_EXISTING_RECEIVED_BY_SANITY_IDS: 'sumExistingReceivedBySanityIds',
    UPSERT_GOODS_INWARD_DETAILS: 'upsertGoodsInwardDetails',
    UPDATE_INVENTORY_STOCK: 'updateInventoryStock'
  },
  MODELS: {
    GOODS_INWARD_MODEL: 'eqms_goods_inward',
    GOODS_INWARD_DETAILS_MODEL: 'eqms_goods_inward_detail',
    PURCHASE_MODEL: 'eqms_purchase_order',
    PURCHASE_ORDER_PART_DETAILS_MODEL: 'eqms_purchase_order_part_detail',
    VENDOR_MODEL: 'eqms_vendors',
    INVENTORY_STOCK_MODEL: 'eqms_inventory_stock',
    STATUS_LK_MODEL: 'eqms_status_lk',
    SANITY_CHECK_INSPECTION_MODEL: 'eqms_sanity_check_inspection'
  },
  VALIDATION_FIELDS: {
    GOODS_INWARD_ID: 'goods_inward_id',
    STATUS_ID: 'status_id',
    PURCHASE_ORDER_ID: 'purchase_order_id',
    SANITY_CHECK_INSPECTION_ID: 'sanity_check_inspection_id',
    RECEIVED_DATE: 'received_date',
    GOODS_INWARD_DETAILS: 'goods_inward_details',
    GOODS_INWARD_DETAILS_ID: 'goods_inward_details_id',
    RECEIVED_QUANTITY: 'received_quantity'
  },
  VALIDATION_MESSAGES: {
    GOODS_INWARD_ID: {
      INVALID: 'goods_inward_id_invalid',
      REQUIRED: 'goods_inward_id_required'
    },
    SANITY_CHECK_INSPECTION_ID: {
      INVALID: 'sanity_check_inspection_id_invalid',
      REQUIRED: 'sanity_check_inspection_id_required'
    },
    STATUS_ID: {
      INVALID: 'status_id_invalid',
      REQUIRED: 'status_id_required'
    },
    PURCHASE_ORDER_ID: {
      INVALID: 'purchase_order_id_invalid',
      REQUIRED: 'purchase_order_id_required'
    },
    RECEIVED_DATE: {
      INVALID: 'received_date_invalid',
      REQUIRED: 'received_date_required'
    },
    GOODS_INWARD_DETAILS: {
      INVALID: 'goods_inward_details_invalid',
      REQUIRED: 'goods_inward_details_required'
    },
    GOODS_INWARD_DETAILS_ID: {
      INVALID: 'goods_inward_details_id_invalid'
    },
    RECEIVED_QUANTITY: {
      INVALID: 'received_quantity_invalid',
      REQUIRED: 'received_quantity_required'
    }
  },
  ERROR_MESSAGES: {
    GOODS_INWARD_NOT_FOUND: 'Goods inward record not found',
    PURCHASE_ORDER_NOT_FOUND: 'Purchase order not found',
    SANITY_INSPECTION_NOT_FOUND: 'Sanity inspection not found',
    INVALID_STATUS_ID: 'Invalid status_id',
    INVALID_SANITY_INSPECTION_OR_QUANTITY: 'invalid_sanity_inspection_or_quantity',
    RECEIVED_QUANTITY_EXCEEDS_ALLOWED: 'received_quantity_exceeds_allowed'
  }
};
