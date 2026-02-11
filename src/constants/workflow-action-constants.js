/**
 * @confidential
 * Classification : Confidential
 * File Description: workflow-action-constants - Contains constants and configuration values
 * @author Esakkiraja
 * @created 14-08-2025
 */

export default {
  MODULE_NAME: 'WORKFLOW_ACTION',
  METHOD_NAMES: {},
  PROCESS: {
    CREATE: 'CREATE',
    UPDATE: 'UPDATE',
    FETCH: 'FETCH'
  },
  SUB_MODULES: {
    WORKFLOW_ACTION: 'workflow-action'
  },
  ERROR_MESSAGES: {
    FORM_MENU_MAPPING_NOT_FOUND: 'Form Menu Mapping Not Found',
    DOCUMENT_GENERATION_FAILED: 'Document generation failed',
    OWNER_NOT_FOUND_FOR_THE_FORM: 'Owner not found for the form',
    INSTANCE_NOT_FOUND: 'Instance Id Not Found',
    DOCUMENT_GENERATION_ERROR_MESSAGE: 'Document generation failed for template:',
    INVALID_CONTEXT_KEY: 'Unknown context type',
    ENTITY_IDS_REQUIRED: 'Entity IDs array is required',
    CONTEXT_REQUIRED: 'Context type and context ID are required',
    FORM_SLUGS_REQUIRED: 'Form slugs array is required',
    COMPLETE_ALL_THE_FORM: 'Complete All The Form Before Submitting For Review',
    FAILED_TO_FETCH_USER_DEPARTMENT_DETAILS: 'Failed to fetch user department details',
    FAILED_TO_FETCH_DEPARTMENT_DETAILS: 'Failed to fetch department details',
    DEPART_HEAD_ROLE_NOT_FOUND: 'Department head role not found',
    INSTANCE_ALREADY_EXIST_FOR_THE_CONTEXT:'Instance already exists for this context',
    ERROR_CHECKING_FORM_ENABLEMENT: 'Error checking form enablement',
    SAME_USER_CANNOT_PERFORM_ACTION: 'continuing with the same user is not allowed'
  },
  ACTION: {
    AUDIT: {
      ORG_WORKFLOW_ACTION_LIST_FETCH: 'Fetch Workflow Action list',
      ORG_WORKFLOW_ACTION_BY_ID_FETCH_SUCCESS: 'Fetch Workflow Action by id',
      ORG_CREATE_INSTANCE: 'Create Instance',
      ORG_UPDATE_TRANSITION: 'Update Transition',
      ORG_GENERATE_DOCUMENT: 'Generate Document'
    }
  },
  CONTROLLER_NAMES: {
    CREATE_INSTANCE: 'createInstance',
    UPDATE_TRANSITION_CONTROLLER: 'updateWorkflowStatus',
    GENERATE_DOCUMENT: 'generateDocument'
  },
  SERVICE_NAMES: {
    CREATE_INSTANCE_SERVICE: 'createInstanceService',
    CREATE_SUB_TASK_SERVICE: 'createSubTask',
    MODIFY_WORKFLOW_ACTION: 'modifyWorkflowAction',
    INITIATE_DOCUMENT_GENERATION: 'initiateDocumentGeneration',
    FETCH_PERMISSION_FOR_MENU: 'fetchPermissionsForMenu',
    FETCH_WORKFLOW_BY_ID: 'fetchWorkFlowIdByProjectInstanceId',
    FETCH_ABAC_PERMISSIONS: 'fetchAbacPermissions',
    ADD_OWNER: 'addFormOwner',
    FETCH_DEPARTMENT_HEAD_ROLE: 'fetchDepartmentHeadRole',
    UPDATE_TO_IN_PROGRESS_STATUS: 'updateToInProgressStatus',
    UPDATE_TO_REOPEN: 'updateToReopen',
    INSERT_WORKFLOW_CONTEXT: 'insertWorkflowContext',
    CREATE_INSTANCE_WITH_FORM_OWNER: 'createInstanceWithFormOwner',
    CHECK_OBJECTS_EXIST: 'CHECK_OBJECTS_EXIST',
    GET_FORM_IDS_BY_SLUG: 'GET_FORM_IDS_BY_SLUG',
    VALIDATE_FORM_COMPLETION: 'validateFormCompletion',
    FETCH_VANITY_DOMAIN: 'fetchVanityDomain',
    GET_ENABLED_FORMS_FOR_PROJECT: 'getEnabledFormsForProject',
    FETCH_CURRENT_STATUS_FOR_WORKFLOW: 'fetchCurrentStatusForWorkflow',
    FILTER_AND_CLEAN_ACTION_CONTROL: 'filterAndCleanActionControl',
    FETCH_AND_FILTER_ACTION_CONTROL: 'fetchAndFilterActionControl',
    REOPEN_AND_UPDATE_RMP_TO_IN_PROGRESS:
      'reopenAndUpdateToInProgressRiskManagementPlan',
    CREATE_WORKFLOW_INSTANCE_FOR_CONTEXT: 'createWorkflowInstanceForContext',
    BUILD_TASK_DATA_ENTRIES: 'buildTaskDataEntries',
    FETCH_TASK_ID_BY_PROJECT_INSTANCE_ID: 'fetchTaskIdByProjectInstanceId',
    VALIDATE_FORM_TYPE: 'validateFormType',
    VALIDATE_DOCUMENT_GENERATION_FOR_DEVIATION_NOTE: 'validateDocumentGenerationForDeviationNote'
  },
  REPO_NAMES: {
    CREATE_INSTANCE_REPOSITORY: 'fetchProjectInstanceRepository',
    FETCH_OWNER_BY_FORM_ID: 'fetchOwnerIdByFormId',
    FIND_FORM_BY_MENU: 'findFormIdByMenuId',
    FIND_TEMPLATE_ID_BY_FORM_ID: 'findTemplateIdByFormId',
    FIND_PROJECT_INSTANCE_BY_PROJECT_ID: 'findProjectInstanceIdByProjectId',
    FETCH_MODULE_BY_SLUG: 'fetchModuleBySlug',
    INSERT_MODULE_CONTEXT: 'insertModuleContext',
    FIND_FORM_ID_BY_MENU_ID: 'findFormIdByMenuId',
    GET_DEPARTMENT: 'getDepartment',
    FIND_USER_DEPARTMENT:'findUserDepartment',
    FIND_DEPARTMENT_HEAD_ROLE: 'findDepartmentHeadRole',
    CHECK_FORM_ENABLED_BY_CONFIG: 'checkFormEnabledByConfig',
    FIND_DEVIATION_NOTE_EXISTS: 'findDeviationNoteExists',
    FETCH_FORM_OWNER_BY_FORM_ID_AND_UNIQUE_ID: 'fetchFormOwnerByFormIdAndUniqueId'
  },
  DAL_NAMES: {
    SELECT_WORKFLOW_ACTION_LIST: 'selectWorkflowActionAll',
    SELECT_WORKFLOW_ACTION_BY_ID: 'selectWorkflowActionById'
  },
  ENDPOINTS_CONSTANTS: {
    ROLE_ID: '?role_id=',
    CURRENT_STATUS_ID: '&current_status_id=',
    USER_ID: '?user_id=',
    TASK_ID: '&task_id='
  },
  MODELS: {
    EQMS_HR_WORKFLOW_ACTION: 'eqms_hr_workflow_action',
    PROJECT_INSTANCE_HEADER: 'eqms_project_instance_header',
    FORM_MENU_MAPPING: 'eqms_form_menu_mapping',
    DOCUMENT_TEMPLATE_FORM_MAPPING: 'eqms_document_template_form_mapping',
    OBJECT: 'eqms_object',
    PROJECT_HEADER: 'eqms_project_header',
    MODULE: 'eqms_module',
    OBJECT_CONTEXT: 'eqms_object_context',
    OBJECT_PROJECT_INSTANCE: 'eqms_object_project_instance',
    CONTEXT_TYPES: 'eqms_context_types',
    DEPARTMENT:'eqms_organization_department',
    USER:'eqms_users',
    EQMS_ROLES_LK:'eqms_roles_lk',
    EQMS_MENU_INSTANCE: 'eqms_menu_instance',
    INCOMING_INSPECTION_DEVIATION_NOTE_MODEL: 'eqms_incoming_inspection_deviation_note'
  },
  VALIDATION_FIELDS: {
    WORKFLOW_ACTION_ID: 'workflow_action_id',
    STATUS: 'status',
    MENU_ID: 'menu_id',
    CONTEXT_ID: 'context_id',
    CONTEXT_TYPE: 'context_type',
    PROJECT_INSTANCE_ID: 'project_instance_id',
    VERSION_TYPE: 'version_type',
    VERIFICATION_TYPE: 'verification_type',
    WATER_MARK_TEXT: 'water_mark_text',
    TASK_ID: 'task_id'
  },
  VALIDATION_MESSAGES: {
    WORKFLOW_ACTION_ID: {
      INVALID: 'WORKFLOW_ACTION_ID_INVALID'
    },
    MENU_ID: {
      EMPTY: 'MENU_ID_EMPTY',
      INVALID: 'MENU_ID_INVALID'
    },
    CONTEXT_ID: {
      EMPTY: 'CONTEXT_ID_EMPTY',
      INVALID: 'CONTEXT_ID_INVALID'
    },
    CONTEXT_TYPE: {
      EMPTY: 'CONTEXT_TYPE_EMPTY',
      INVALID: 'CONTEXT_TYPE_INVALID'
    },
    PROJECT_INSTANCE_ID: {
      EMPTY: 'PROJECT_INSTANCE_ID_EMPTY',
      INVALID: 'PROJECT_INSTANCE_ID_INVALID'
    },
    VERSION_TYPE: {
      EMPTY: 'VERSION_TYPE_EMPTY',
      INVALID: 'VERSION_TYPE_INVALID'
    },
    VERIFICATION_TYPE: {
      EMPTY: 'VERIFICATION_TYPE_EMPTY',
      INVALID: 'VERIFICATION_TYPE_INVALID'
    },
    WATER_MARK_TEXT: {
      EMPTY: 'WATER_MARK_TEXT_EMPTY',
      INVALID: 'WATER_MARK_TEXT_INVALID'
    },
    TASK_ID: {
      INVALID: 'TASK_ID_INVALID'
    }
  },
  INSTANCE_NAME: {
    sanity_check_inspection: 'Sanity Specification Check',
    incoming_inspection: 'Incoming Inspection'
  },
  TASK_NAME: {
    sanity_check_inspection: 'Sanity Specification Check-'
  },
  KEYS: {
    sanity_check_inspection: 'sanity_check_inspection',
    incoming_inspection: 'incoming_inspection'
  },

  CHOSEN_TYPE: {
    sanity_check_inspection: 'sanity_check_inspection',
    incoming_inspection: 'incoming_inspection',
    deviation_note: 'deviation_note',
    record_generation_incoming_inspection: 'record_generation_incoming_inspection',
    record_generation_deviation_note:'record_generation_deviation_note'
  },
  CONTEXT_CONDITIONS: {
    record_generation_incoming_inspection: 'incoming_inspection_results_id',
    record_generation_deviation_note:'incoming_inspection_results_id'
  },
  TEMPLATE_TYPE: {
    DEVIATION_NOTE_TEMPLATE: 'record_generation_deviation_note'
  },
  PATH_CONSTANTS: {
    PROJECT_INSTANCE_ID: '?project_instance_id=',
    KEY: '&key=',
    VALUE: '&value='
  },
  WORKFLOW_STATUS: {
    APPROVED: 'approved',
    REVIEWER_APPROVED: 'reviewer_approved',
    YET_TO_START: 'yet_to_start',
    REVIEWER_REJECTED: 'reviewer_rejected',
    REJECTED: 'rejected',
    CEO_REJECTED: 'ceo_rejected',
    IN_PROGRESS: 'in_progress',
    REOPEN: 're_open'
  },
  COMMENT_TYPE: {
    APPROVER: 'approver',
    OWNER: 'owner'
  },
  VERIFICATION_TYPE: {
    REVIEWED: 'Reviewed',
    APPROVER_APPROVED: 'Approved'
  },
  EXECUTION_TYPE: {
    PARALLEL: 'PARALLEL',
    SEQUENTIAL: 'SEQUENTIAL'
  },
  VERSION_TYPE: {
    MAJOR: 'MAJOR',
    MINOR: 'MINOR'
  },
  WATER_MARK_TEXT: {
    DRAFT: 'DRAFT',
    PUBLISHED: 'PUBLISHED'
  },
  OWNER_TYPE: { CREATOR: 'creator', REVIEWER: 'reviewer', APPROVER: 'approver' },
  FORM_ENTITY_TYPE: 'form',
  MODULE_ENTITY_TYPE: 'module',
  FILTER_DATA: 'filterApprovedData',
  APPROVED_DATA: 'Approved',
  SYSTEM_GENERATED: 'system-generated',
  URL_KEY: {
    PURCHASE_ORDER_PART_DETAIL_ID: 'purchase_order_part_detail_id',
    DOMAIN: 'domain',
    CONTEXT_INSTANCE_ID: 'context_instance_id',
    PURCHASE_ORDER_ID: 'purchase_order_id',
  },
  TASK_URL: {
    sanity_check_inspection: '{domain}/quality-control-management/sanity-check-inspection/{purchase_order_id}/{purchase_order_part_detail_id}'
  },
  TEAM_HEAD_SUFFIX: '_team_head',
  REVIEWER_SUFFIX: '_team_reviewer',
  LOGGER_MESSAGES: {
    GETTING_ENABLED_FORMS_FOR_PROJECT:
      'Getting enabled forms for project',
    CHECKING_FORM_ENABLEMENT: 'Checking form enablement',
    FORM_NOT_ENABLED_FOR_PROJECT: 'not enabled for project',
    RETURNING_EMPTY_PERMISSIONS: 'Returning empty permissions due to missing required parameters',
    WORKFLOW_RESULT_NOT_FOUND: 'Workflow result not found for reopen validation',
    CURRENT_STATUS_NAME_MISSING: 'Current status name is missing in workflow result',
    CURRENT_STATUS_NOT_APPROVED: 'Current status is not approved, cannot reopen workflow',
    WORKFLOW_STATUS_VALIDATION_SUCCESS:'Workflow status validation successful for reopen operation',
    INSTANCE_NOT_FOUND_ABORTING_OPERATIONS:
      'Instance not found, aborting workflow status update operations',
    CREATING_WORKFLOW_INSTANCE_WITH_FORM_OWNER: 'Creating workflow instance with form owner',
    CREATING_WORKFLOW_INSTANCE_SERVICE: 'Creating workflow instance service',
    UPDATING_WORKFLOW_STATUS_TO_IN_PROGRESS: 'Updating workflow status to in progress',
    WORKFLOW_INSTANCE_CREATION_COMPLETED: 'Workflow instance creation completed successfully',
    FORM_TYPE_NOT_ONE_SKIP_PROCESS: 'Form type is not one, skipping workflow status update process',
    CONTEXT_TYPE_IS_NULL_OR_UNDEFINED: 'contextType is null or undefined',
    CONTEXT_ID_IS_NULL_OR_UNDEFINED: 'contextId is null or undefined',
    MENU_SLUG_IS_NULL_OR_UNDEFINED: 'menuSlug is null or undefined',
    PARAMETER_VALIDATION_FAILED: 'Parameter validation failed:'
  },
  DATABASE_FIELDS: {
    MENU_INSTANCE_TYPE_ID: 'menu_instance_type_id',
    IS_ACTIVE: 'is_active'
  },
  DYNAMIC_FORMS_CONFIG: {
    other_hazards: {
      checkValue: 'other_hazards'
    },
  },
  NOMENCLATURE: {
    RECORD_GENERATION: 'RECORD_GENERATION'
  },
  SANITY_CHECK_INSPECTION_CONTEXT_TYPE: 'sanity_check_inspection'
};
