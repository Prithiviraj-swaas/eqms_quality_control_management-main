/**
 * File Name: incoming-inspection-constants.js
 * Description: Constants for Incoming Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'incoming-inspection',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INCOMING_INSPECTION_LIST:
        'Quality Control Incoming Inspection List',
      QUALITY_CONTROL_INCOMING_INSPECTION_VIEW:
        'Quality Control Incoming Inspection View'
    }
  },
  CONTROLLER_NAMES: {
    GET_INCOMING_INSPECTION_LIST: 'getIncomingInspectionList',
    GET_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID:
      'getIncomingInspectionByPurchaseOrderId'
  },
  SERVICE_NAMES: {
    FETCH_INCOMING_INSPECTION_LIST: 'fetchIncomingInspectionList',
    FETCH_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID:
      'fetchIncomingInspectionByPurchaseOrderId'
  },
  REPO_NAMES: {
    FIND_INCOMING_INSPECTION_LIST: 'findIncomingInspectionList',
    FIND_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID:
      'findIncomingInspectionByPurchaseOrderId',
    FETCH_PROJECT_TYPE_ID_USING_SLUG: 'fetchProjectTypeIdUsingSlug'
  },
  MODELS: {
    INCOMING_INSPECTION_MODEL: 'eqms_incoming_inspection',
    INCOMING_INSPECTION_PART_DETAILS_MODEL: 'eqms_incoming_inspection_part_details',
    INCOMING_INSPECTION_RESULTS_MODEL: 'eqms_incoming_inspection_results',
    PURCHASE_ORDER_MODEL: 'eqms_purchase_order',
    PURCHASE_ORDER_PART_DETAILS_MODEL: 'eqms_purchase_order_part_detail',
    VENDOR_MODEL: 'eqms_vendors',
    VENDOR_PART_CATEGORY_MAPPER_MODEL: 'eqms_vendor_part_category_mapper',
    PART_CATEGORY_MODEL: 'eqms_part_category',
    PART_LK_MODEL: 'eqms_part_lk',
    PROJECT_TYPE_MODEL: 'eqms_project_type'
  },
  VALIDATION_FIELDS: {
    PURCHASE_ORDER_ID: 'purchase_order_id'
  },
  VALIDATION_MESSAGES: {
    PURCHASE_ORDER_ID: {
      INVALID: 'purchase_order_id_invalid',
      REQUIRED: 'purchase_order_id_required'
    }
  },
  ERROR_MESSAGES: {
    ENCRYPTION_KEY_NOT_AVAILABLE:
      'Encryption key is not available for vendor decryption',
    ENCRYPTION_KEY_RESOLUTION_FAILED: 'Failed to resolve encryption key',
    VENDOR_DECRYPTION_FAILED: 'Vendor name decryption failed',
    UNKNOWN_ERROR_FALLBACK: 'Unknown error'
  },
  CONTEXT_TYPE: {
    INCOMING_INSPECTION: 'incoming_inspection'
  },
  KEYS: {
    incoming_inspection: 'context_instance_id'
  },
};
