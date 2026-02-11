/**
 * File Name: failure-type-constants.js
 * Description: Constants for Failure Type module
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'FAILURE-TYPE',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_FAILURE_TYPE_LIST: 'Fetch failure type list'
    }
  },
  CONTROLLER_NAMES: {
    GET_FAILURE_TYPE_LIST: 'getFailureTypeList'
  },
  SERVICE_NAMES: {
    FETCH_FAILURE_TYPE_LIST: 'fetchFailureTypeList'
  },
  REPO_NAMES: {
    FIND_FAILURE_TYPE_LIST: 'findFailureTypeList'
  },
  MODELS: {
    FAILURE_TYPE_MODEL: 'eqms_failure_type_lk'
  },
  VALIDATION_FIELDS: {
    STATUS: 'status'
  },
  VALIDATION_MESSAGES: {
    STATUS: {
      INVALID: 'status_invalid'
    }
  }
};
