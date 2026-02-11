/**
 * File Name: equipment-calibration-constants.js
 * Description: Constants for Equipment Calibration module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'EQUIPMENT-CALIBRATION',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_EQUIPMENT_CALIBRATION_LIST: 'Fetch equipment calibration list'
    }
  },
  CONTROLLER_NAMES: {
    GET_EQUIPMENT_CALIBRATION_LIST: 'getEquipmentCalibrationList'
  },
  SERVICE_NAMES: {
    FETCH_EQUIPMENT_CALIBRATION_LIST: 'fetchEquipmentCalibrationList'
  },
  REPO_NAMES: {
    FIND_EQUIPMENT_CALIBRATION_LIST: 'findEquipmentCalibrationList'
  },
  MODELS: {
    EQUIPMENT_CALIBRATION_MODEL: 'eqms_equipment_calibration_details'
  },
  VALIDATION_FIELDS: {
    EQUIPMENT_CALIBRATION_ID: 'equipment_calibration_id',
    EQUIPMENT_ITEM_ID: 'equipment_item_id',
    STATUS: 'status'
  },
  VALIDATION_MESSAGES: {
    EQUIPMENT_CALIBRATION_ID: {
      INVALID: 'equipment_calibration_id_invalid'
    },
    EQUIPMENT_ITEM_ID: {
      INVALID: 'equipment_item_id_invalid'
    },
    STATUS: {
      INVALID: 'status_invalid'
    }
  }
};

