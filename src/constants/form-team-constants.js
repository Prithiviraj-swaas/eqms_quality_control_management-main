import commonConstants from './common-constants.js';
import menuSlugConstants from './menu-slug-constants.js';

/**
 *Classification : Confidential
 **/

const {
  STATUS_VALUE: { ACTIVE, INACTIVE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE, DELETE }
  },
  HTTP_STATUS: { NOT_FOUND, CONFLICT }
} = commonConstants;

const {
  MENU_SLUG: { FORM_TEAM: FORM_TEAM_MENU },
  ACTIVITY_SLUG
} = menuSlugConstants;

const MODULE_NAME = 'Form a Team';

const CONTROLLER_NAME = {
  FETCH_ALL_FORM_TEAM_CONTROLLER: 'formTeamFetchAllController',
  FETCH_FORM_TEAM_BY_ID_CONTROLLER: 'formTeamFetchByIdController',
  UPSERT_FORM_TEAM_CONTROLLER: 'formTeamUpsertController',
  DELETE_FORM_TEAM_CONTROLLER: 'formTeamDeleteController'
};

const SERVICE_NAME = {
  FETCH_ALL: 'formTeamFetchAllService',
  FETCH_BY_ID: 'formTeamFetchByIdService',
  UPSERT: 'formTeamUpsertService',
  DELETE: 'formTeamDeleteService'
};

const REPOSITORY = {
  FETCH_ALL: 'formTeamFetchAllRepository',
  FETCH_BY_ID: 'formTeamFetchByIdRepository',
  FETCH_DETAILS: 'formTeamFetchDetailsRepository',
  FETCH_STATUS: 'formTeamFetchStatusRepository',
  CREATE_TEAM: 'formTeamCreateRepository',
  UPDATE_TEAM: 'formTeamUpdateRepository',
  CREATE_DETAILS: 'formTeamCreateDetailsRepository',
  UPDATE_DETAILS: 'formTeamUpdateDetailsRepository',
  DELETE_TEAM: 'formTeamDeleteRepository',
  UPSERT_TEAM: 'formTeamUpsertRepository',
  CHECK_DUPLICATE_DETAILS: 'checkDuplicateTeamDetailsRepository'
};

const AUDIT = {
  ACTION: {
    FETCH_ALL_FORM_TEAM: 'Fetch All Form Teams',
    FETCH_FORM_TEAM_BY_ID: 'Fetch Form Team By Id',
    UPSERT_FORM_TEAM: 'Upsert Form Team',
    DELETE_FORM_TEAM: 'Delete Form Team'
  },
  PROCESS: {
    FETCH,
    INSERT,
    UPDATE,
    DELETE
  }
};

const ACTIONS = {
  AUDIT: { ...AUDIT.ACTION }
};

const MENU = {
  NAME: FORM_TEAM_MENU,
  ACTIVITIES: {
    LIST: ACTIVITY_SLUG.LIST,
    VIEW: ACTIVITY_SLUG.VIEW,
    UPSERT: ACTIVITY_SLUG.UPSERT,
    DELETE: ACTIVITY_SLUG.DELETE
  }
};

const TABLES = {
  TEAM: 'eqms_purchase_team',
  TEAM_HISTORY: 'eqms_purchase_team_history',
  TEAM_DETAILS: 'eqms_purchase_team_details',
  TEAM_DETAILS_HISTORY: 'eqms_purchase_team_details_history',
  PURCHASE_ORDER: 'eqms_purchase_order',
  PURCHASE_ORDER_PART_DETAIL: 'eqms_purchase_order_part_detail',
  VENDOR_PART_CATEGORY_MAPPER: 'eqms_vendor_part_category_mapper',
  PART_CATEGORY: 'eqms_part_category',
  SKILL_MASTER: 'eqms_hr_skill_master',
  EMPLOYEE: 'eqms_organization_employee',
  STATUS_LK: 'eqms_status_lk'
};

const RESPONSE_MESSAGES = {
  FETCH_ALL_SUCCESS: 'form_team_fetch_success',
  FETCH_BY_ID_SUCCESS: 'form_team_fetch_by_id_success',
  UPSERT_SUCCESS: 'form_team_upsert_success',
  DELETE_SUCCESS: 'form_team_delete_success'
};

const ERROR_MESSAGES = {
  TEAM_NOT_FOUND: 'Team not found',
  TEAM_DETAILS_NOT_FOUND: 'Team details not found',
  DUPLICATE_TEAM_DETAIL: 'Combination already exists for the purchase order',
  PURCHASE_ORDER_NOT_FOUND: 'Purchase order not found'
};

const VALIDATION_FIELDS = {
  TEAM_ID: 'team_id',
  STATUS: 'status',
  PURCHASE_ORDER_NUMBER_ID: 'purchase_order_number_id'
};

const VALIDATION_MESSAGES = {
  STATUS: {
    INVALID: 'status_invalid'
  },
  TEAM_ID: {
    INVALID: 'team_id_invalid'
  },
  PURCHASE_ORDER_NUMBER_ID: {
    INVALID: 'purchase_order_number_id_invalid'
  }
};

const DEFAULTS = {
  ACTIVE,
  INACTIVE
};

const HTTP_ERRORS = {
  NOT_FOUND,
  CONFLICT
};

const MODELS = {
  STATUS_LK_MODEL: 'eqms_status_lk'
};

const DUPLICATE_TEAM_DETAIL_PROCESS = {
  CHECK: 'Check Duplicate Team Details',
  VALIDATE_INSERT: 'Validate Insert Duplicate Team Details',
  VALIDATE_UPDATE: 'Validate Update Duplicate Team Details'
};

const SUB_MODULE_PROCESS = {
  FORM_TEAM: {
    FETCH,
    DELETE,
    UPSERT: INSERT
  }
};

export default {
  MODULE_NAME,
  MODELS,
  CONTROLLER_NAME,
  REPOSITORY,
  SERVICE_NAME,
  AUDIT,
  ACTIONS,
  MENU,
  TABLES,
  RESPONSE_MESSAGES,
  ERROR_MESSAGES,
  VALIDATION_FIELDS,
  VALIDATION_MESSAGES,
  DEFAULTS,
  HTTP_ERRORS,
  DUPLICATE_TEAM_DETAIL_PROCESS,
  SUB_MODULE_PROCESS
};

