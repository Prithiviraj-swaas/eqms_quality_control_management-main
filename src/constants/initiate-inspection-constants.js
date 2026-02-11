/**
 * File Name: initiate-inspection-constants.js
 * Description: Constants for Initiate Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'initiate-inspection',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INITIATE_INSPECTION_UPSERT:
        'Quality Control Initiate Inspection Upsert',
      QUALITY_CONTROL_INITIATE_INSPECTION_VIEW:
        'Quality Control Initiate Inspection View'
    }
  },
  CONTROLLER_NAMES: {
    UPSERT_INITIATE_INSPECTION: 'upsertInitiateInspection',
    GET_INITIATE_INSPECTION_BY_ID: 'getInitiateInspectionById'
  },
  SERVICE_NAMES: {
    UPSERT_INITIATE_INSPECTION: 'upsertInitiateInspection',
    FETCH_INITIATE_INSPECTION_BY_ID: 'fetchInitiateInspectionById'
  },
  REPO_NAMES: {
    FIND_OR_CREATE_INCOMING_INSPECTION_PART_DETAILS:
      'findOrCreateIncomingInspectionPartDetails',
    UPSERT_INCOMING_INSPECTION_RESULTS: 'upsertIncomingInspectionResults',
    INSERT_SUPPORTING_FILES: 'insertSupportingFiles',
    UPSERT_SPECIFICATION_RESULTS: 'upsertSpecificationResults',
    UPSERT_DEVIATION_NOTE: 'upsertDeviationNote',
    UPDATE_SUPPORTING_FILES_STATUS: 'updateSupportingFilesStatus',
    FIND_INITIATE_INSPECTION_BY_ID: 'findInitiateInspectionById',
    FIND_INITIATE_INSPECTION_UNIT_BY_ID: 'findInitiateInspectionUnitById',
    FIND_INITIATE_INSPECTION_BATCH_BY_ID: 'findInitiateInspectionBatchById',
    FIND_PART_QUANTITY_TYPE_BY_GOODS_INWARD_DETAIL_ID:
      'findPartQuantityTypeByGoodsInwardDetailId',
    UPSERT_UNIT_RESULTS: 'upsertUnitResults',
    UPSERT_BATCH_RESULTS: 'upsertBatchResults',
    UPSERT_SPEC_UNIT_RESULTS: 'upsertSpecUnitResults',
    UPSERT_SPEC_BATCH_RESULTS: 'upsertSpecBatchResults',
    INACTIVE_UNIT_RESULTS_NOT_IN_PAYLOAD:
      'inactiveUnitResultsNotInPayload',
    INACTIVE_BATCH_RESULTS_NOT_IN_PAYLOAD:
      'inactiveBatchResultsNotInPayload',
    INACTIVE_SPEC_BATCH_RESULTS_NOT_IN_PAYLOAD:
      'inactiveSpecBatchResultsNotInPayload'
  },
  MODELS: {
    INCOMING_INSPECTION_PART_DETAILS_MODEL:
      'eqms_incoming_inspection_part_details',
    INCOMING_INSPECTION_RESULTS_MODEL: 'eqms_incoming_inspection_results',
    INCOMING_INSPECTION_RESULTS_SUPPORTING_FILES_MODEL:
      'eqms_incoming_inspection_results_supporting_files',
    INCOMING_INSP_SPEC_RESULTS_MODEL: 'eqms_incoming_insp_spec_results',
    INCOMING_INSPECTION_DEVIATION_NOTE_MODEL:
      'eqms_incoming_inspection_deviation_note',
    GOODS_INWARD_DETAIL_MODEL: 'eqms_goods_inward_detail',
    INCOMING_INSPECTION_UNIT_RESULTS_MODEL:
      'eqms_incoming_inspection_unit_results',
    INCOMING_INSPECTION_BATCH_RESULTS_MODEL:
      'eqms_incoming_inspection_batch_results',
    INCOMING_INSP_SPEC_UNIT_RESULTS_MODEL:
      'eqms_incoming_insp_spec_unit_results',
    INCOMING_INSP_SPEC_BATCH_RESULTS_MODEL:
      'eqms_incoming_insp_spec_batch_results'
  },
  VALIDATION_FIELDS: {
    GOODS_INWARD_DETAIL_ID: 'goods_inward_detail_id',
    INSPECTION_QUANTITY: 'inspection_quantity',
    REJECTION_PER_BATCH: 'rejection_per_batch',
    REJECTION_CONFIRMATION: 'rejection_confirmation'
  },
  VALIDATION_MESSAGES: {
    GOODS_INWARD_DETAIL_ID: {
      INVALID: 'goods_inward_detail_id_invalid',
      REQUIRED: 'goods_inward_detail_id_required'
    },
    INSPECTION_QUANTITY: {
      INVALID: 'inspection_quantity_invalid',
      REQUIRED: 'inspection_quantity_required'
    },
    REJECTION_PER_BATCH: {
      INVALID: 'rejection_per_batch_invalid',
      REQUIRED: 'rejection_per_batch_required'
    },
    REJECTION_CONFIRMATION: {
      INVALID: 'rejection_confirmation_invalid',
      REQUIRED: 'rejection_confirmation_required'
    }
  },
  ERROR_MESSAGES: {
    INVALID_SPECIFICATION_DATA: 'Invalid specification details provided',
    INVALID_DEVIATION_NOTE_DATA: 'Invalid deviation note data provided'
  }
};
