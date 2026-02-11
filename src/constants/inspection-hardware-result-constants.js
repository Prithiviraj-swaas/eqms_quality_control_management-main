/**
 * File Name: inspection-hardware-result-constants.js
 * Description: Constants for Inspection Hardware Result module
 * Author: Esakkiraja
 * Created Date: 2025-11-14
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'inspection-hardware-result',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INSPECTION_HARDWARE_RESULT_VIEW:
        'Quality Control Inspection Hardware Result View',
      QUALITY_CONTROL_INSPECTION_HARDWARE_RESULT_UPSERT:
        'Quality Control Inspection Hardware Result Upsert'
    }
  },
  CONTROLLER_NAMES: {
    GET_TEST_PROCEDURE_INSPECTION_BY_PURCHASE_ORDER_PART_ID:
      'getInspectionHardwareResultByPurchaseOrderPartId',
    UPSERT_INSPECTION_HARDWARE_RESULT: 'upsertInspectionHardwareResult'
  },
  SERVICE_NAMES: {
    FETCH_INSPECTION_HARDWARE_RESULT_BY_PURCHASE_ORDER_PART_ID:
      'fetchInspectionHardwareResultByPurchaseOrderPartId'
  },
  REPO_NAMES: {
    UPSERT_INSPECTION_HARDWARE_RESULT: 'upsertInspectionHardwareResult',
    INSERT_INSPECTION_HARDWARE_SUPPORTING_FILES:
      'insertInspectionHardwareSupportingFiles',
    UPDATE_INSPECTION_HARDWARE_SUPPORTING_FILES_STATUS:
      'updateInspectionHardwareSupportingFilesStatus',
    FIND_INSPECTION_HARDWARE_RESULT_BY_ID: 'findInspectionHardwareResultById'
  },
  MODELS: {
    HARDWARE_RESULT_MODEL: 'eqms_incoming_inspection_hardware_result',
    HARDWARE_RESULT_SUPPORTING_FILES_MODEL:
      'eqms_incoming_insp_hardware_result_supporting_files',
    INCOMING_INSPECTION_PART_DETAILS_MODEL:
      'eqms_incoming_inspection_part_details'
  },
  VALIDATION_FIELDS: {
    INSPECTION_HARDWARE_RESULT_ID: 'inspection_hardware_result_id',
    READING_MONITOR: 'reading_monitor',
    CAUSE_STAGE: 'cause_stage',
    FAILURE_TYPE_ID: 'failure_type_id',
    RESULT_ID: 'result_id'
  },
  VALIDATION_MESSAGES: {
    INSPECTION_HARDWARE_RESULT_ID: {
      INVALID: 'inspection_hardware_result_id_invalid',
      REQUIRED: 'inspection_hardware_result_id_required'
    },
    RESULT_ID: {
      INVALID: 'result_id_invalid',
      REQUIRED: 'result_id_required'
    },
    READING_MONITOR: {
      INVALID: 'reading_monitor_invalid',
      REQUIRED: 'reading_monitor_required'
    },
    CAUSE_STAGE: {
      INVALID: 'cause_stage_invalid',
      REQUIRED: 'cause_stage_required'
    },
    FAILURE_TYPE_ID: {
      INVALID: 'failure_type_id_invalid',
      REQUIRED: 'failure_type_id_required'
    }
  }
};
