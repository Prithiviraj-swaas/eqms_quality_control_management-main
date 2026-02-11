/**
 * File Name: part-category-constants.js
 * Description: Constants for Part Category module
 * Author: Aruna Swaminathan
 * Created Date: 20-11-2025
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'part-category',
  ACTION: {
    AUDIT: {
      VENDOR_PART_CATEGORY_LIST: 'Fetch part category list'
    }
  },
  CONTROLLER_NAMES: {
    GET_PART_CATEGORY_LIST: 'getPartCategoryList'
  },
  SERVICE_NAMES: {
    FETCH_PART_CATEGORY_LIST: 'fetchPartCategoryListService'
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
  RESPONSE_MESSAGES: {
    FETCH_LIST_SUCCESS: 'part_category_fetch_list_success'
  }
};

