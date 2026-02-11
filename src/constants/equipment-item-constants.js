/**
 * File Name: equipment-item-constants.js
 * Description: Constants for Equipment Item module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'EQUIPMENT-ITEM',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_EQUIPMENT_ITEM_LIST: 'Fetch equipment item list'
    }
  },
  CONTROLLER_NAMES: {
    GET_EQUIPMENT_ITEM_LIST: 'getEquipmentItemList'
  },
  SERVICE_NAMES: {
    FETCH_EQUIPMENT_ITEM_LIST: 'fetchEquipmentItemList'
  },
  REPO_NAMES: {
    FIND_EQUIPMENT_ITEM_LIST: 'findEquipmentItemList'
  },
  MODELS: {
    EQUIPMENT_ITEM_MODEL: 'eqms_equipment_item'
  },
  VALIDATION_FIELDS: {
    EQUIPMENT_ITEM_ID: 'equipment_item_id',
    EQUIPMENT_ID: 'equipment_id',
    STATUS: 'status'
  },
  VALIDATION_MESSAGES: {
    EQUIPMENT_ITEM_ID: {
      INVALID: 'equipment_item_id_invalid'
    },
    EQUIPMENT_ID: {
      INVALID: 'equipment_id_invalid'
    },
    STATUS: {
      INVALID: 'status_invalid'
    }
  }
};

