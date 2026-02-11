/**
 * File Name: sanity-check-inspection-constants.js
 * Description: Constants for Sanity Check Inspection module
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */

export default {
  MODULE_NAME: 'sanity-check-inspection',
  ACTION: {
    AUDIT: {
      VENDOR_SANITY_CHECK_INSPECTION_UPSERT: 'Upsert sanity check inspection',
      VENDOR_SANITY_CHECK_INSPECTION_LIST: 'Get sanity check inspection list',
      VENDOR_SANITY_CHECK_INSPECTION_LIST_BY_ID: 'Get sanity check inspection by id',
      VENDOR_SANITY_CHECK_INSPECTION_DELETE: 'Delete sanity check inspection'
    }
  },
  CONTROLLER_NAMES: {
    UPSERT_SANITY_CHECK_INSPECTION: 'upsertSanityCheckInspection',
    GET_SANITY_CHECK_INSPECTION_LIST: 'getSanityCheckInspectionList',
    GET_SANITY_CHECK_INSPECTION_BY_ID: 'getSanityCheckInspectionById',
    DELETE_SANITY_CHECK_INSPECTION: 'deleteSanityCheckInspection'
  },
  SERVICE_NAMES: {
    UPSERT_SANITY_CHECK_INSPECTION: 'upsertSanityCheckInspection',
    GET_SANITY_CHECK_INSPECTION_LIST: 'getSanityCheckInspectionList',
    GET_SANITY_CHECK_INSPECTION_BY_ID: 'getSanityCheckInspectionById',
    DELETE_SANITY_CHECK_INSPECTION: 'deleteSanityCheckInspection',
    FILTER_BY_WORKFLOW_STATUS: 'filterDataFromWorkflowApproved'
  },
  REPO_NAMES: {
    UPSERT_SANITY_CHECK_INSPECTION: 'upsertSanityCheckInspection',
    FIND_SANITY_CHECK_INSPECTION_LIST: 'findSanityCheckInspectionList',
    FIND_SANITY_CHECK_INSPECTION_BY_ID: 'findSanityCheckInspectionById',
    DELETE_SANITY_CHECK_INSPECTION: 'deleteSanityCheckInspection',
    FIND_SANITY_CHECK_INSPECTION_SPEC_RESULT: 'findSanityCheckInspectionSpecResult',
    INSERT_SANITY_CHECK_INSPECTION_SPEC_RESULTS: 'insertSanityCheckInspectionSpecResults',
    UPDATE_SANITY_CHECK_INSPECTION_SPEC_RESULTS: 'updateSanityCheckInspectionSpecResults',
    INSERT_SANITY_CHECK_INSPECTION_SUPPORTING_FILES: 'insertSanityCheckInspectionSupportingFiles',
    UPDATE_SANITY_CHECK_INSPECTION_SUPPORTING_FILES: 'updateSanityCheckInspectionSupportingFiles',
    CHECK_INSPECTION_EXISTS_BY_PART_DETAIL_ID: 'checkInspectionExistsByPartDetailId',
    FIND_PURCHASE_ORDER_ID_BY_PART_DETAIL_ID: 'findPurchaseOrderIdByPartDetailId'
  },
  MODELS: {
    SANITY_CHECK_INSPECTION_MODEL: 'eqms_sanity_check_inspection',
    SANITY_CHECK_INSPECTION_SPEC_RESULTS_MODEL: 'eqms_sanity_check_inspection_spec_results',
    SANITY_CHECK_INSPECTION_SUPPORTING_FILES_MODEL: 'eqms_sanity_check_inspection_supporting_files',
    PURCHASE_ORDER_PART_DETAIL_MODEL: 'eqms_purchase_order_part_detail',
    PURCHASE_ORDER_MODEL: 'eqms_purchase_order',
    GOODS_INWARD_MODEL: 'eqms_goods_inward',
    PART_LK_MODEL: 'eqms_part_lk',
    STATUS_LK_MODEL: 'eqms_status_lk'
  },
  VALIDATION_FIELDS: {
    SANITY_CHECK_INSPECTION_ID: 'sanity_check_inspection_id',
    PART_DETAIL_ID: 'part_detail_id',
    PURCHASE_ORDER_ID: 'purchase_order_id',
    VENDOR_ID: 'vendor_id',
    SPECIFICATIONS: 'specifications',
    SUPPLY_REFERENCE_NO: 'supply_reference_no',
    SUPPLY_RECEIVED: 'supply_received',
    STATUS: 'status',
    WORKFLOW_STATUS: 'workflow_status'
  },
  VALIDATION_MESSAGES: {
    SANITY_CHECK_INSPECTION_ID: {
      INVALID: 'sanity_check_inspection_id_invalid',
      REQUIRED: 'sanity_check_inspection_id_required'
    },
    PART_DETAIL_ID: {
      INVALID: 'part_detail_id_invalid',
      REQUIRED: 'part_detail_id_required'
    },
    PURCHASE_ORDER_ID: {
      INVALID: 'purchase_order_id_invalid'
    },
    VENDOR_ID: {
      INVALID: 'vendor_id_invalid'
    },
    SPECIFICATIONS: {
      INVALID: 'specifications_invalid',
      REQUIRED: 'specifications_required'
    },
    SUPPLY_REFERENCE_NO: {
      INVALID: 'supply_reference_no_invalid',
      REQUIRED: 'supply_reference_no_required'
    },
    SUPPLY_RECEIVED: {
      INVALID: 'supply_received_invalid',
      REQUIRED: 'supply_received_required'
    },
    STATUS: {
      INVALID: 'status_invalid'
    },
    WORKFLOW_STATUS: {
      INVALID: 'workflow_status_invalid'
    }
  },
  ERROR_MESSAGES: {
    INSPECTION_ALREADY_EXISTS: 'INSPECTION-ALREADY-EXISTS-FOR-PART-DETAIL'
  },
  PURCHASE_ORDER_ID_KEY: 'purchase_order_id',
  PURCHASE_ORDER_PART_DETAIL_ID:'purchase_order_part_detail_id',
  WORKFLOW_STATUS_VALUES: {
    APPROVED: 'approved',
    REJECTED: 'rejected',
    APPROVED_REJECTED: 'approved,rejected',
    REJECTED_APPROVED: 'rejected,approved'
  }
};
