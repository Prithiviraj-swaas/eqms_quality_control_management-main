/**
 * File Name: api-path-constants.js
 *Classification : Confidential
 **/

const endpoints = {
  APPLICATION_BASE_PATH: '/',
  AUTH_PATH_URL: '/api/v1/auth/verify-token',
  AUTH_SERVICE_PATH: '/api/v1/auth/verify-token',
  API_BASE_PATH: '/api/v1/',
  ORG_RECORD_GENERATION: '/api/v1/organization/record/generate-document',
  PERMISSIONS_MENU_SERVICE_PATH: '/api/v1/organization/tenant/menu/all',
  PERMISSIONS_ACTIVITY_SERVICE_PATH: '/api/v1/organization/tenant/activity/all',
  AUTH_SERVICE_TOKEN_PATH: '/api/v1/auth/service-token',
  DMS_UPLOAD_SERVICE_PATH: '/api/v1/dms/assets',
  DMS_DELETE_SERVICE_PATH: '/api/v1/dms/assets/',
  DMS_FETCH_SERVICE_PATH: '/api/v1/dms/assets/fetch-many',
  DMS_VERSION_FETCH_PATH: '/api/v1/dms/assets/version/',
  DRAFT_FETCH_PATH: '/api/v1/magic-save/fetch-draft',
  VENDOR_PURCHASE_PURCHASE_ORDER_FETCH_PATH: '/api/v1/vendor-purchase/purchase-order/',
  ADD_FORM_OWNER: '/api/v1/organization/context/',
  DMS_RECORD_GENERATION_PATH: '/api/v1/dms/records/generate/',
  DMS_RECORD_METADATA_PATH: '/api/v1/dms/records/meta-data',
  // Task management endpoints
  FETCH_SUB_TASK_DATA: '/api/v1/pms/tasks/all',
  WORKFLOW_UPDATE_TRANSITION_PATH: '/api/v1/pms/task-transition/',
  WORKFLOW_INSERT_COMMENTS_PATH: '/api/v1/pms/tasks/comments/',
  WORKFLOW_FETCH_COMMENTS_PATH: '/api/v1/pms/tasks/comments/',
  FETCH_CURRENT_STATUS_PATH: '/api/v1/pms/task-transition/',
  WORKFLOW_FETCH_ALL_POSSIBLE_STATUS_URL: '/api/v1/pms/task-transition/possible-transition/',
  WORKFLOW_FETCH_CURRENT_STATUS_URL: '/api/v1/pms/task-transition?project_instance_id=',
  VANITY_DOMAIN_PATH: '/api/v1/organization/tenant?tenant_id=',
  WORKFLOW_ACTION_PATH: '/api/v1/auth/abac/allowed-action',
  FETCH_PROJECT_INSTANCE_PATH: '/api/v1/pms/project-instance/',
  PMS_PROJECT_INSTANCE_CREATE_PATH: '/api/v1/pms/project-instance/create-project',
  PMS_PROJECT_INSTANCE_CREATE_INSTANCE_PATH: '/api/v1/pms/project-instance/',
  PMS_CREATE_SUB_TASK_PATH: '/api/v1/pms/tasks/create-task/',
  PMS_PROJECT_INSTANCE_PATH: '/api/v1/pms/project-instance/',
  FETCH_PROJECT_INSTANCE_BY_ID_PATH: '/api/v1/pms/project-instance/',
  REVIEWER_LIST: '/api/v1/pms/project-instance/reviewer-list/',
  NOMENCLATURE_API: '/api/v1/organization/nomenclature/',
  FETCH_ALL_PROJECT_INSTANCE_PATH: '/api/v1/pms/project-instance/all',
  QUALITY_CONTROL: {
    BASE_PATH: 'quality-control/',
    GOODS_INWARD: {
      BASE_PATH: 'goods-inward',
      ACTION: {
        FETCH_ALL: '/all',
        FETCH_BY_ID: '/:goods_inward_id',
        UPSERT: '/',
        DELETE: '/:goods_inward_id'
      }
    },
    NON_CONFORMANCE_DETAILS: {
      BASE_PATH: 'non-conformance-details',
      ACTION: {
        FETCH_ALL: '/all',
        FETCH_BY_ID: '/:inspection_result_id',
        UPSERT: '/',
        DELETE: '/:conformance_details_id'
      }
    },
    SANITY_SPEC_CHECKLIST: {
      BASE_PATH: 'sanity-specification-checklist',
      ACTION: {
        FETCH_ALL: '/all',
        FETCH_BY_ID: '/:purchase_order_id',
        UPSERT: '/',
        GROUP_DROPDOWN: '/groups/all',
        DELETE: '/:sanity_specification_checklist_id'
      }
    },
    INCOMING_INSPECTION: {
      BASE_PATH: 'incoming-inspection',
      ACTION: {
        FETCH_ALL: '/all',
        FETCH_BY_ID: '/:purchase_order_id'
      }
    },
    INITIATE_INSPECTION: {
      BASE_PATH: 'initiate-inspection',
      ACTION: {
        UPSERT: '/',
        FETCH_BY_ID: '/:goods_inward_detail_id'
      }
    },
    INSPECTION_SPECIFICATION: {
      BASE_PATH: 'inspection-specification',
      ACTION: {
        FETCH_BY_ID: '/:goods_inward_detail_id'
      }
    },
    INSPECTION_HARDWARE_RESULT: {
      BASE_PATH: 'inspection-hardware-result',
      ACTION: {
        FETCH_BY_ID: '/:inspection_hardware_result_id',
        UPSERT: '/'
      }
    },
    INSPECTION_SOFTWARE_RESULT: {
      BASE_PATH: 'inspection-software-result',
      ACTION: {
        FETCH_BY_ID: '/:inspection_software_result_id',
        UPSERT: '/'
      }
    },
    EQUIPMENT_ITEM: {
      BASE_PATH: 'equipment-item',
      ACTION: {
        FETCH_ALL: '/all'
      }
    },
    EQUIPMENT_CALIBRATION: {
      BASE_PATH: 'equipment-calibration',
      ACTION: {
        FETCH_ALL: '/all'
      }
    },
    FAILURE_TYPE: {
      BASE_PATH: 'failure-type',
      ACTION: {
        FETCH_ALL: '/all'
      }
    },
    SANITY_CHECK_INSPECTION: {
      BASE_PATH: 'sanity-check-inspection',
      ACTION: {
        FETCH_ALL: '/all',
        FETCH_BY_ID: '/',
        UPSERT: '/',
        DELETE: '/:sanity_check_inspection_id'
      }
    },
    FORM_TEAM: {
      BASE_PATH: 'form-team',
      ACTION: {
        FETCH_ALL_FORM_TEAM: '/all',
        FETCH_FORM_TEAM_BY_ID: '/:purchase_order_number_id',
        DELETE_FORM_TEAM: '/:team_id',
        UPSERT_FORM_TEAM: '/'
      }
    },
    PART_CATEGORY: {
      BASE_PATH: 'part-category',
      ACTION: {
        FETCH_LIST: '/'
      }
    },
    WORKFLOW_ACTION: {
      BASE_PATH: 'workflow-action',
      ACTION: {
        CREATE_TRANSITION: '/',
        UPDATE_TRANSITION: '/',
        GENERATE_DOCUMENT_PATH: '/generate-document'
      }
    },
    RECORD_GENERATION: {
      BASE_PATH: 'record-generation',
      ACTION: {
        INCOMING_INSPECTION: '/incoming-inspection'
      }
    }
  }
};

export default endpoints;
