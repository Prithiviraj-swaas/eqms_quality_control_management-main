/**
 * File Name: sanity-specification-checklist-constants.js
 * Description: Constants for Sanity Specification Checklist module
 * @author Dinesh
 * @created 11-11-2025
 * @confidential
 */
export default {
  MODULE_NAME: 'sanity-specification-checklist',
  ACTION: {
    AUDIT: {
      SANITY_SPEC_CHECKLIST_LIST: 'Fetch sanity specification checklist list',
      SANITY_SPEC_CHECKLIST_BY_ID: 'Fetch sanity specification checklist by id',
      SANITY_SPEC_CHECKLIST_UPSERT: 'Upsert sanity specification checklist',
      SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN: 'Fetch sanity specification checklist groups dropdown',
      SANITY_SPEC_CHECKLIST_DELETE: 'Delete sanity specification checklist'
    }
  },
  CONTROLLER_NAMES: {
    GET_SANITY_SPEC_CHECKLIST_LIST: 'getSanitySpecChecklistList',
    GET_SANITY_SPEC_CHECKLIST_BY_ID: 'getSanitySpecChecklistById',
    UPSERT_SANITY_SPEC_CHECKLIST: 'upsertSanitySpecChecklist',
    GET_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN: 'getSanitySpecChecklistGroupDropdown',
    DELETE_SANITY_SPEC_CHECKLIST: 'deleteSanitySpecChecklist'
  },
  SERVICE_NAMES: {
    FETCH_SANITY_SPEC_CHECKLIST_LIST: 'fetchSanitySpecChecklistList',
    FETCH_SANITY_SPEC_CHECKLIST_BY_ID: 'fetchSanitySpecChecklistById',
    UPSERT_SANITY_SPEC_CHECKLIST: 'upsertSanitySpecChecklist',
    FETCH_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN: 'fetchSanitySpecChecklistGroupDropdown',
    DELETE_SANITY_SPEC_CHECKLIST: 'deleteSanitySpecChecklist'
  },
  REPO_NAMES: {
    FIND_SANITY_SPEC_CHECKLIST_LIST: 'findSanitySpecChecklistList',
    FIND_SANITY_SPEC_CHECKLIST_BY_ID: 'findSanitySpecChecklistById',
    UPSERT_SANITY_SPEC_CHECKLIST: 'upsertSanitySpecChecklist',
    FIND_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN: 'findSanitySpecChecklistGroupDropdown',
    FIND_OR_CREATE_CHECKLIST: 'findOrCreateChecklist',
    INSERT_SANITY_SPEC_CHECKLIST_GROUP: 'insertSanitySpecChecklistGroup',
    FIND_SANITY_SPEC_CHECKLIST_GROUP: 'findSanitySpecChecklistGroup',
    FIND_SANITY_SPEC_CHECKLIST_GROUPS_BY_NAMES: 'findSanitySpecChecklistGroupsByNames',
    INSERT_SANITY_SPEC_CHECKLIST_GROUPS_BATCH: 'insertSanitySpecChecklistGroupsBatch',
    UPDATE_SANITY_SPEC_CHECKLIST_GROUPS_ITERATIVE: 'updateSanitySpecChecklistGroupsIterative',
    INSERT_SANITY_SPEC_CHECKLIST_APPLICABLE_GROUPS_BATCH:
      'insertSanitySpecChecklistApplicableGroupsBatch',
    UPDATE_SANITY_SPEC_CHECKLIST_APPLICABLE_GROUPS_ITERATIVE:
      'updateSanitySpecChecklistApplicableGroupsIterative',
    INSERT_SANITY_SPEC_CHECKLIST_DETAILS_BATCH: 'insertSanitySpecChecklistDetailsBatch',
    UPDATE_SANITY_SPEC_CHECKLIST_DETAILS_ITERATIVE: 'updateSanitySpecChecklistDetailsIterative',
    UPSERT_SANITY_SPEC_CHECKLIST_DETAIL: 'upsertSanitySpecChecklistDetail',
    UPDATE_SANITY_SPEC_CHECKLIST_DETAIL: 'updateSanitySpecChecklistDetail',
    INSERT_SANITY_SPEC_CHECKLIST_DETAIL: 'insertSanitySpecChecklistDetail',
    DELETE_SANITY_SPEC_CHECKLIST: 'deleteSanitySpecChecklist'
  },
  MODELS: {
    SANITY_SPEC_CHECKLIST_MODEL: 'eqms_sanity_spec_checklist',
    SANITY_SPEC_CHECKLIST_GROUP_LK_MODEL: 'eqms_sanity_spec_checklist_group_lk',
    SANITY_SPEC_CHECKLIST_DETAIL_MODEL: 'eqms_sanity_spec_checklist_detail',
    SANITY_SPEC_CHECKLIST_APPLICABLE_GROUP_MODEL: 'eqms_sanity_spec_checklist_applicable_group',
    SAMPLE_ORDER_MODEL: 'eqms_purchase_order',
    VENDOR_MODEL: 'eqms_vendors',
    VENDOR_TYPE_LK_MODEL: 'eqms_vendor_type_lk',
    STATUS_MODEL: 'eqms_status_lk'
  },
  GROUP_TYPES: {
    USER_DEFINED: 'user_defined'
  },
  VALIDATION_FIELDS: {
    PURCHASE_ORDER_ID: 'purchase_order_id',
    sanity_specification_checklist_id: 'sanity_specification_checklist_id',
    STATUS: 'status',
    SPECIFICATION: 'specification',
    SPECIFICATION_DETAIL_ID: 'specification_detail_id',
    GROUP_ID: 'group_id',
    GROUP_NAME: 'group_name',
    IS_NEW_GROUP: 'is_new_group',
    SPECIFICATION_TEXT: 'specification',
    STATUS_ID: 'status_id',
    DISPLAY_ORDER: 'display_order'
  },
  VALIDATION_MESSAGES: {
    PURCHASE_ORDER_ID: {
      INVALID: 'purchase_order_id_invalid',
      REQUIRED: 'purchase_order_id_required'
    },
    sanity_specification_checklist_id: {
      INVALID: 'sanity_specification_checklist_id_invalid',
      REQUIRED: 'sanity_specification_checklist_id_required'
    },
    STATUS: {
      INVALID: 'status_invalid'
    },
    SPECIFICATION: {
      INVALID: 'specification_invalid',
      REQUIRED: 'specification_required'
    },
    SPECIFICATION_TEXT: {
      REQUIRED: 'specification_text_required',
      INVALID_HTML: 'Specification text cannot contain HTML tags'
    },
    SPECIFICATION_DISPLAY_ORDER: {
      INVALID: 'specification_display_order_invalid'
    },
    STATUS_ID: {
      INVALID: 'status_id_invalid'
    },
    IS_NEW_GROUP: {
      INVALID: 'is_new_group_invalid'
    }
  },
  ERROR_MESSAGES: {
    PURCHASE_ORDER_NOT_FOUND: 'Purchase order not found',
    INVALID_SPECIFICATION_DATA: 'Invalid specification data provided',
    DUPLICATE_GROUP_NAMES: 'Duplicate group names found in payload',
    GROUP_NAMES_ALREADY_EXIST: 'Group names already exist',
    GROUP_ID_REQUIRED: 'Group ID is required for specification',
    APPLICABLE_GROUP_ID_REQUIRED: 'Applicable group ID is required for specification'
  },
  DEFAULT_VALUES: {
    STATUS_ID: 1,
    DISPLAY_ORDER: 1
  }
};
