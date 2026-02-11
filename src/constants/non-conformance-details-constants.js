/**
 * File Name: non-conformance-details-constants.js
 * Description: Constants for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'non-conformance-details',
  ACTION: {
    AUDIT: {
      VENDOR_NON_CONFORMANCE_DETAILS_LIST: 'Fetch non-conformance details list',
      VENDOR_NON_CONFORMANCE_DETAILS_BY_ID: 'Fetch non-conformance details by id',
      VENDOR_NON_CONFORMANCE_DETAILS_UPSERT: 'Upsert non-conformance details'
    }
  },
  CONTROLLER_NAMES: {
    GET_NON_CONFORMANCE_DETAILS_LIST: 'getNonConformanceDetailsList',
    GET_NON_CONFORMANCE_DETAILS_BY_ID: 'getNonConformanceDetailsById',
    UPSERT_NON_CONFORMANCE_DETAILS: 'upsertNonConformanceDetails'
  },
  SERVICE_NAMES: {
    FETCH_NON_CONFORMANCE_DETAILS_LIST: 'fetchNonConformanceDetailsList',
    FETCH_NON_CONFORMANCE_DETAILS_BY_ID: 'fetchNonConformanceDetailsById',
    UPSERT_NON_CONFORMANCE_DETAILS: 'upsertNonConformanceDetails',
    HANDLE_ACTION_PLAN_DETAILS: 'handleActionPlanDetails',
    HANDLE_FILE_DELETION: 'handleFileDeletion',
    HANDLE_FILE_UPLOADS: 'handleFileUploads',
    HANDLE_FILE_MAPPINGS: 'handleFileMappings'
  },
  REPO_NAMES: {
    FIND_NON_CONFORMANCE_DETAILS_LIST: 'findNonConformanceDetailsList',
    FIND_NON_CONFORMANCE_DETAILS_BY_ID: 'findNonConformanceDetailsById',
    UPSERT_NON_CONFORMANCE_DETAILS: 'upsertNonConformanceDetails',
    FIND_ACTION_PLAN_BY_ID: 'findActionPlanById',
    UPSERT_RETURN_DETAILS: 'upsertReturnDetails',
    UPSERT_SCRAP_DETAILS: 'upsertScrapDetails',
    UPSERT_REWORK_DETAILS: 'upsertReworkDetails',
    HARD_DELETE_ACTION_PLAN_DETAILS: 'hardDeleteActionPlanDetails',
    UPSERT_NON_CONFORMANCE_FILES: 'upsertNonConformanceFiles',
    UPDATE_NON_CONFORMANCE_FILES_STATUS: 'updateNonConformanceFilesStatus'
  },
  MODELS: {
    NON_CONFORMANCE_DETAILS_MODEL: 'eqms_non_conformance_details',
    INCOMING_INSPECTION_RESULTS_MODEL: 'eqms_incoming_inspection_results',
    INCOMING_INSPECTION_PART_DETAILS_MODEL: 'eqms_incoming_inspection_part_details',
    PURCHASE_ORDER_PART_DETAIL_MODEL: 'eqms_purchase_order_part_detail',
    PURCHASE_ORDER_MODEL: 'eqms_purchase_order',
    PART_LK_MODEL: 'eqms_part_lk',
    PART_CATEGORY_MODEL: 'eqms_part_category',
    ACTION_PLANNED_LK_MODEL: 'eqms_action_planned_lk',
    ACTION_PLANNED_RETURN_DETAILS_MODEL: 'eqms_action_planned_return_details',
    ACTION_PLANNED_SCRAP_DETAILS_MODEL: 'eqms_action_planned_scrap_details',
    ACTION_PLANNED_REWORK_DETAILS_MODEL: 'eqms_action_planned_rework_details',
    NON_CONFORMANCE_SUPPORTING_FILES_MODEL: 'eqms_non_conformance_details_supporting_files',
    VENDOR_PART_CATEGORY_MAPPER_MODEL: 'eqms_vendor_part_category_mapper',
    INCOMING_INSPECTION_DEVIATION_NOTE_MODEL: 'eqms_incoming_inspection_deviation_note',
    EQMS_ACTION_PLANNED_LK:'eqms_action_planned_lk'
  },
  VALIDATION_FIELDS: {
    INSPECTION_RESULT_ID: 'inspection_result_id',
    INSPECTION_PART_DETAILS_ID: 'inspection_part_details_id',
    NON_CONFORMANCE_DETAILS_ID: 'conformance_details_id',
    DEFECT_DETAILS: 'defect_details',
    ACTION_PLAN_ID: 'action_plan_slug',
    RETURN_DETAILS: 'return_details',
    DISPOSAL_INFORMATION: 'disposal_informmation',
    SCRAP_DESCRIPTION: 'scrap_description',
    EMPLOYEE_ID: 'employee_id',
    REWORK_INSTRUCTION: 'rework_instruction',
    DOCUMENTS_TO_CREATE: 'documents_to_create',
    CREATE_META_DATA: 'create_meta_data',
    UPDATE_META_DATA: 'update_meta_data',
    DOCUMENTS_TO_DELETE: 'documents_to_delete',
    STATUS: 'status'
  },
  VALIDATION_MESSAGES: {
    INSPECTION_RESULT_ID: {
      INVALID: 'inspection_result_id_invalid',
      REQUIRED: 'inspection_result_id_required'
    },
    INSPECTION_PART_DETAILS_ID: {
      INVALID: 'inspection_part_details_id_invalid',
      REQUIRED: 'inspection_part_details_id_required'
    },
    NON_CONFORMANCE_DETAILS_ID: {
      INVALID: 'conformance_details_id_invalid',
      REQUIRED: 'conformance_details_id_required'
    },
    DEFECT_DETAILS: {
      INVALID: 'defect_details_invalid',
      REQUIRED: 'defect_details_required'
    },
    ACTION_PLAN_ID: {
      INVALID: 'action_plan_id_invalid',
      REQUIRED: 'action_plan_id_required'
    },
    STATUS: {
      INVALID: 'status_invalid'
    },
    RETURN_DETAILS: {
      INVALID: 'return_details_invalid'
    },
    DISPOSAL_INFORMATION: {
      INVALID: 'disposal_information_invalid'
    },
    SCRAP_DESCRIPTION: {
      INVALID: 'scrap_description_invalid'
    },
    EMPLOYEE_ID: {
      INVALID: 'employee_id_invalid'
    },
    REWORK_INSTRUCTION: {
      INVALID: 'rework_instruction_invalid'
    }
  },
  ERROR_MESSAGES: {
    NON_CONFORMANCE_DETAILS_NOT_FOUND: 'Non-conformance details not found',
    INSPECTION_RESULT_NOT_FOUND: 'Inspection result not found',
    INSPECTION_PART_DETAILS_NOT_FOUND: 'Inspection part details not found',
    ACTION_PLAN_NOT_FOUND: 'Action plan not found',
    INVALID_ACTION_PLAN_SLUG: 'Invalid action plan slug'
  },
  ACTION_PLAN_SLUGS: {
    RETURN: 'return',
    SCRAP: 'scrap',
    REWORK: 'rework'
  },
  LOG_MESSAGES: {
    ACTION_PLAN_DETAILS_SKIPPED_MISSING_ID:
      'Action plan details skipped: actionPlanId is missing',
    RETURN_DETAILS_SKIPPED_MISSING_PARAM:
      'Return details skipped: returnDetails parameter is missing ' +
      'for action plan slug',
    SCRAP_DETAILS_SKIPPED_MISSING_PARAM:
      'Scrap details skipped: scrapDescription and ' +
      'disposalInformation parameters are missing for action plan slug',
    REWORK_DETAILS_SKIPPED_MISSING_PARAM:
      'Rework details skipped: employeeId and reworkInstruction ' +
      'parameters are missing for action plan slug'
  }
};

