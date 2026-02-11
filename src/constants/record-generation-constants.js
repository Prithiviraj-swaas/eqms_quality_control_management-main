/**
 * File Name: record-generation-constants.js
 * Description: Constants for Record Generation module
 * Author: Auto-generated
 * Created Date: 2025-12-08
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'record-generation',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_RECORD_GENERATION_GENERATE: 'Quality Control Record Generation Generate'
    }
  },
  CONTROLLER_NAMES: {
    GET_INCOMING_INSPECTION_VARIABLES: 'getIncomingInspectionVariables'
  },
  SERVICE_NAMES: {
    FETCH_INCOMING_INSPECTION_VARIABLES: 'fetchIncomingInspectionVariables'
  },
  REPO_NAMES: {
    FIND_INCOMING_INSPECTION_VARIABLES: 'findIncomingInspectionVariables'
  },
  MODELS: {
    INCOMING_INSPECTION_RESULTS_MODEL: 'eqms_incoming_inspection_results'
  },
  VALIDATION_FIELDS: {
    GOODS_INWARD_DETAIL_ID: 'goods_inward_detail_id'
  },
  VALIDATION_MESSAGES: {
    GOODS_INWARD_DETAIL_ID: {
      INVALID: 'goods_inward_detail_id_invalid',
      REQUIRED: 'goods_inward_detail_id_required'
    },
    INCOMING_INSPECTION_RESULTS_ID: {
      INVALID: 'incoming_inspection_results_id_invalid',
      REQUIRED: 'incoming_inspection_results_id_required'
    },
    DATA_QUERY_PARAMETER: {
      REQUIRED: 'data_query_parameter_required',
      INVALID_FORMAT: 'data_query_parameter_invalid_format',
      INVALID_JSON: 'data_query_parameter_invalid_json'
    }
  },
  VERIFICATION_RESULT: {
    PASS_INDICATOR: 'P',
    FAIL_INDICATOR: 'F',
    SLUGS: {
      PASS: 'pass',
      FAIL: 'fail'
    }
  },
  BATCH_PROCESSING: {
    CHUNK_SIZE: 5,
    DEFAULT_UNIT_NUMBER: 0
  },
  DISPLAY_LABELS: {
    SL_NO: 'Sl No',
    SPECS: 'Specs'
  },
  UNIT_FIELDS: {
    UNIT_1: 'unit_1',
    UNIT_2: 'unit_2',
    UNIT_3: 'unit_3',
    UNIT_4: 'unit_4',
    UNIT_5: 'unit_5'
  },
  UNIT_VALUE_FIELDS: {
    UNIT_1_VALUE: 'unit_1_value',
    UNIT_2_VALUE: 'unit_2_value',
    UNIT_3_VALUE: 'unit_3_value',
    UNIT_4_VALUE: 'unit_4_value',
    UNIT_5_VALUE: 'unit_5_value'
  },
  UNIT_INDICES: {
    UNIT_1_INDEX: 0,
    UNIT_2_INDEX: 1,
    UNIT_3_INDEX: 2,
    UNIT_4_INDEX: 3,
    UNIT_5_INDEX: 4
  }
};
