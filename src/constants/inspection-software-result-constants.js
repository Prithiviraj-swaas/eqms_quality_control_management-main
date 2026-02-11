/**
 * File Name: test-procedure-inspection-constants.js
 * Description: Constants for Test Procedure Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

export default { 
  MODULE_NAME: 'inspection-software-result',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INSPECTION_SOFTWARE_RESULT_UPSERT:
        'Quality Control Inspection Software Result Upsert'
    }
  },
  CONTROLLER_NAMES: {
    UPSERT_INSPECTION_SOFTWARE_RESULT: 'upsertInspectionSoftwareResult',
    GET_INSPECTION_SOFTWARE_RESULT_BY_ID: 'getInspectionSoftwareResultById'
  },
  SERVICE_NAMES: {
    UPSERT_INSPECTION_SOFTWARE_RESULT: 'upsertInspectionSoftwareResult',
    FETCH_INSPECTION_SOFTWARE_RESULT_BY_ID: 'fetchInspectionSoftwareResultById'
  },
  REPO_NAMES: {
    UPSERT_INSPECTION_SOFTWARE_RESULT: 'upsertInspectionSoftwareResult',
    INSERT_INSPECTION_SOFTWARE_SUPPORTING_FILES:
      'insertInspectionSoftwareSupportingFiles',
    UPDATE_INSPECTION_SOFTWARE_SUPPORTING_FILES_STATUS:
      'updateInspectionSoftwareSupportingFilesStatus',
    FIND_INSPECTION_SOFTWARE_RESULT_BY_ID: 'findInspectionSoftwareResultById'
  },
  MODELS: {
    INCOMING_INSPECTION_PART_DETAILS_MODEL:
      'eqms_incoming_inspection_part_details',
    SOFTWARE_RESULT_MODEL: 'eqms_incoming_inspection_software_result',
    SOFTWARE_RESULT_SUPPORTING_FILES_MODEL:
      'eqms_incoming_insp_software_result_supporting_files'
  },
  VALIDATION_FIELDS: {
    INSPECTION_SOFTWARE_RESULT_ID: 'inspection_software_result_id',
    RESULT_ID: 'result_id',
    ACTUAL_OUTPUT: 'actual_output'
  },
  VALIDATION_MESSAGES: {
    INSPECTION_SOFTWARE_RESULT_ID: {
      INVALID: 'inspection_software_result_id_invalid',
      REQUIRED: 'inspection_software_result_id_required'
    },
    RESULT_ID: {
      INVALID: 'result_id_invalid',
      REQUIRED: 'result_id_required'
    },
    ACTUAL_OUTPUT: {
      INVALID: 'actual_output_invalid',
      REQUIRED: 'actual_output_required'
    }
  }
};
