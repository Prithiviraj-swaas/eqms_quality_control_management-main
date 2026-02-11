/**
 * @confidential
 * Classification : Confidential
 * File Description: workflow-action-service - Service for workflow action operations
 * @author Venkata Surya
 * @created 13-10-2025
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import workflowActionConstants from '../constants/workflow-action-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import workflowActionRepository from '../repositories/workflow-action-repository.js';
import microServiceAPICall from '../helpers/external-api-helpers.js';
import methodConstants from '../constants/methods-constants.js';
import appConfig from '../config/app-config.js';
import endpoints from '../constants/api-path-constants.js';
import { createTaskPayload, extractParentTaskId } from '../helpers/form-subtask-structure.js';
import toSlug from '../helpers/slug-helper.js';
import errorHelpers from '../helpers/error-helpers.js';
import numbers from '../constants/number-constants.js';
import { getMenuPermissionsStrict } from '../helpers/permissions-helper.js';
import nomenclatureRepository from '../repositories/nomenclature-repository.js';

const {
  WORKFLOW_FETCH_COMMENTS_PATH,
  FETCH_CURRENT_STATUS_PATH,
  FETCH_PROJECT_INSTANCE_BY_ID_PATH
} = endpoints;
const fetchReviewerList = `${appConfig.PMS_SERVICE_URL}${endpoints.REVIEWER_LIST}`;
const fetchCurrentStatusUrl = `${appConfig.PMS_SERVICE_URL}${FETCH_CURRENT_STATUS_PATH}`;
const nomenclatureUrl = `${appConfig.ORG_SERVICE_URL}${endpoints.NOMENCLATURE_API}`;
const fetchProjectInstanceByIdUrl = `${appConfig.PMS_SERVICE_URL}${FETCH_PROJECT_INSTANCE_BY_ID_PATH}`;
const fetchAllTasks = `${appConfig.PMS_SERVICE_URL}${endpoints.FETCH_ALL_PROJECT_INSTANCE_PATH}`;

const {
  MODULE_NAME,
  PROCESS: { CREATE, UPDATE, FETCH },
  SERVICE_NAMES: {
    CREATE_INSTANCE_SERVICE,
    CREATE_SUB_TASK_SERVICE,
    MODIFY_WORKFLOW_ACTION,
    INITIATE_DOCUMENT_GENERATION,
    FETCH_PERMISSION_FOR_MENU,
    FETCH_WORKFLOW_BY_ID,
    FETCH_ABAC_PERMISSIONS,
    ADD_OWNER,
    INSERT_WORKFLOW_CONTEXT,
    UPDATE_TO_IN_PROGRESS_STATUS,
    UPDATE_TO_REOPEN,
    CREATE_INSTANCE_WITH_FORM_OWNER,
    CHECK_OBJECTS_EXIST,
    GET_FORM_IDS_BY_SLUG,
    VALIDATE_FORM_COMPLETION,
    FETCH_DEPARTMENT_HEAD_ROLE,
    FETCH_VANITY_DOMAIN,
    GET_ENABLED_FORMS_FOR_PROJECT,
    FETCH_CURRENT_STATUS_FOR_WORKFLOW,
    BUILD_TASK_DATA_ENTRIES,
    FETCH_TASK_ID_BY_PROJECT_INSTANCE_ID,
    VALIDATE_FORM_TYPE,
    VALIDATE_DOCUMENT_GENERATION_FOR_DEVIATION_NOTE,
    FETCH_ALL_TASK
  },
  INSTANCE_NAME,
  TASK_NAME,
  KEYS,
  CHOSEN_TYPE,
  WORKFLOW_STATUS: {
    APPROVED,
    REVIEWER_APPROVED,
    YET_TO_START,
    CEO_REJECTED,
    REJECTED,
    REVIEWER_REJECTED,
    IN_PROGRESS
  },
  VERSION_TYPE: { MAJOR, MINOR },
  VERIFICATION_TYPE: { APPROVER_APPROVED, REVIEWED },
  COMMENT_TYPE: { APPROVER, OWNER },
  WATER_MARK_TEXT: { DRAFT, PUBLISHED },
  ERROR_MESSAGES: {
    FORM_MENU_MAPPING_NOT_FOUND,
    DOCUMENT_GENERATION_FAILED,
    INSTANCE_NOT_FOUND,
    DOCUMENT_GENERATION_ERROR_MESSAGE,
    INVALID_CONTEXT_KEY,
    ENTITY_IDS_REQUIRED,
    CONTEXT_REQUIRED,
    FORM_SLUGS_REQUIRED,
    COMPLETE_ALL_THE_FORM,
    FAILED_TO_FETCH_USER_DEPARTMENT_DETAILS,
    INSTANCE_ALREADY_EXIST_FOR_THE_CONTEXT,
    DEPART_HEAD_ROLE_NOT_FOUND,
    SAME_USER_CANNOT_PERFORM_ACTION
  },
  FORM_ENTITY_TYPE,
  CONTEXT_CONDITIONS,
  FILTER_DATA,
  SYSTEM_GENERATED,
  ENDPOINTS_CONSTANTS: { USER_ID, TASK_ID },
  URL_KEY: { DOMAIN, PURCHASE_ORDER_ID, CONTEXT_INSTANCE_ID, PURCHASE_ORDER_PART_DETAIL_ID },
  TASK_URL,
  TEAM_HEAD_SUFFIX,
  REVIEWER_SUFFIX,
  NOMENCLATURE: { RECORD_GENERATION },
  TEMPLATE_TYPE: { DEVIATION_NOTE_TEMPLATE },
  SANITY_CHECK_INSPECTION_CONTEXT_TYPE
} = workflowActionConstants;
const { POST, GET } = methodConstants;
const {
  MODULE_TYPE: { SERVICE },
  DB_CONSTANT: { ACTIVE_RECORD },
  HTTP_STATUS: { BAD_REQUEST },
  SUB_MODULE: {
    COMMON_PROCESS: { INSERT }
  },
  STATUS_VALUE: { ACTIVE },
  CONTEXT_FORMS,
  ERROR_MESSAGES: { TEMPLATE_NOT_FOUND }
} = commonConstants;
const { DYNAMIC_FORMS_CONFIG, LOGGER_MESSAGES } = workflowActionConstants;
const { ZERO } = numbers;
const { INFO, ERROR } = loggerConstants;
const { START, END } = loggerMessages.INFO;
const { WORKFLOW_FETCH_ALL_POSSIBLE_STATUS_URL, WORKFLOW_FETCH_CURRENT_STATUS_URL } = endpoints;
const createProjectInstanceUrl =
  `${appConfig.PMS_SERVICE_URL}` + `${endpoints.PMS_PROJECT_INSTANCE_CREATE_PATH}`;
const createProjectInitializationUrl =
  `${appConfig.PMS_SERVICE_URL}` + `${endpoints.PMS_PROJECT_INSTANCE_CREATE_INSTANCE_PATH}`;
const createSubTaskUrl = `${appConfig.PMS_SERVICE_URL}${endpoints.PMS_CREATE_SUB_TASK_PATH}`;
const fetchProjectInstanceUrl =
  `${appConfig.PMS_SERVICE_URL}` + `${endpoints.PMS_PROJECT_INSTANCE_PATH}`;
const updateTransitionUrl =
  `${appConfig.PMS_SERVICE_URL}` + `${endpoints.WORKFLOW_UPDATE_TRANSITION_PATH}`;
const fetchCommentUrl = `${appConfig.PMS_SERVICE_URL}${endpoints.WORKFLOW_FETCH_COMMENTS_PATH}`;
const insertCommentUrl = `${appConfig.PMS_SERVICE_URL}${endpoints.WORKFLOW_INSERT_COMMENTS_PATH}`;
const fetchSubTaskDataUrl = `${appConfig.PMS_SERVICE_URL}${endpoints.FETCH_SUB_TASK_DATA}`;
const generateRecordUrl = `${appConfig.DMS_SERVICE_URL}${endpoints.DMS_RECORD_GENERATION_PATH}`;
const recordMetaDataPath = `${appConfig.DMS_SERVICE_URL}${endpoints.DMS_RECORD_METADATA_PATH}`;
const fetchWorkflowId = `${appConfig.PMS_SERVICE_URL}${endpoints.FETCH_PROJECT_INSTANCE_PATH}`;
const fetchPermissionUrl = `${appConfig.AUTH_SERVICE_URL}${endpoints.WORKFLOW_ACTION_PATH}`;
const addOwnerUrl = `${appConfig.ORG_SERVICE_URL}${endpoints.ADD_FORM_OWNER}`;
const getVanityUrl = `${appConfig.ORG_SERVICE_URL}${endpoints.VANITY_DOMAIN_PATH}`;
const { PMS_SERVICE_URL } = appConfig;

class WorkflowActionService {
  /**
   * Function Name: createInstanceService
   * Classification : Confidential
   * Params: payload, correlationId, db
   * Description: This method acts as a service layer to fetch task_group_names for a given form_id.
   * Author: Venkata Surya
   * Created Date:2025-10-08
   */
  createInstanceService = async (
    payload,
    correlationId,
    db,
    createSubTask = false,
    options = {}
  ) => {
    const { reuseExistingInstance = false } = options;

    const methodName = CREATE_INSTANCE_SERVICE;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Logger start
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { contextType, department, contextId } = payload;
      let projectInstanceId = null;

      // Check if instance exists
      const instances = await workflowActionRepository.fetchProjectInstanceRepository(
        payload,
        correlationId,
        db
      );
      const validInstances = instances.filter(instance => {
        return Object.values(instance).some(value => value !== null);
      });
      // Handle existing instance based on flag
      if (validInstances.length) {
        if (reuseExistingInstance) {
          // Skip project creation and microservice calls, reuse existing instance
          projectInstanceId = instances[0].projectInstanceId;
          payload.projectInstanceId = projectInstanceId;

          commonLoggerObj.message = `Reusing existing instance: ${projectInstanceId}`;
          logger.info(createLogMessageObj(commonLoggerObj));

          // Only create sub-task if flag is enabled
          let subTaskResponse = null;
          if (createSubTask) {
            subTaskResponse = await this.createSubTask({
              payload,
              department,
              contextType,
              contextId,
              projectInstanceId,
              correlationId,
              db
            });
          }

          // Logger end
          commonLoggerObj.message = END(messageObj);
          const endLog = createLogMessageObj(commonLoggerObj);
          logger.info(endLog);

          return {
            projectInstanceId,
            isReused: true,
            subTaskResponse
          };
        } else {
          // Current behavior - return null if instance exists
          commonLoggerObj.message = INSTANCE_ALREADY_EXIST_FOR_THE_CONTEXT;
          logger.info(createLogMessageObj(commonLoggerObj));
          return null;
        }
      }

      // Generate project name (no unique identifier needed)
      const projectName = `${INSTANCE_NAME[contextType]}-${contextId}`;

      // Create new project instance
      const projectInstance = await microServiceAPICall(
        payload,
        {
          project_name: projectName,
          status: ACTIVE
        },
        createProjectInstanceUrl,
        POST,
        correlationId
      );

      projectInstanceId = projectInstance.data.project_instance_id;
      payload.projectInstanceId = projectInstanceId;

      // Insert Project instance in context table
      await this.insertWorkflowContext({
        payload,
        correlationId,
        db
      });

      // Initialize project
      await microServiceAPICall(
        payload,
        {
          project_instance_id: projectInstanceId,
          project_type_slug: contextType,
          status: ACTIVE
        },
        createProjectInitializationUrl,
        POST,
        correlationId
      );

      // Create sub-tasks if flag is enabled
      if (createSubTask) {
        await this.createSubTask({
          payload,
          department,
          contextType,
          contextId,
          projectInstanceId,
          correlationId,
          db
        });
      }

      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return {
        projectInstanceId,
        projectName,
        isReused: false
      };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * @confidential
   * Function Name: buildTaskDataEntries
   * Classification : Confidential
   * @description Builds task data entries array dynamically based on context type
   * using factory pattern. Common entries are included for all context types,
   * with additional context-specific entries appended based on the contextType parameter.
   * @function buildTaskDataEntries
   * @author Venkata Surya
   * @created 15-10-2025
   * @param {Object} payload - The payload object containing context information
   * @param {string} payload.uniqueId - The unique identifier for the context instance
   * @param {string} payload.contextId - The context ID (e.g., product ID)
   * @param {string} contextType - The context type
   * (e.g., 'customer_feedback', 'order_acknowledgement')
   * @param {string} vanityDomain - The vanity domain URL value
   * @returns {Array<Object>} - Array of task data entry objects with key-value pairs
   */
  buildTaskDataEntries = (payload, contextType, vanityDomain) => {
    const methodName = BUILD_TASK_DATA_ENTRIES;
    const commonLoggerObj = {
      uniqueId: payload.correlationId || '',
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };

    // Factory function pattern for building task data entries
    const TASK_DATA_BUILDERS = {
      sanity_check_inspection: (p, domain, ctxType) => [
        { key: KEYS[ctxType], value: p.uniqueId },
        { url_key: DOMAIN, url_value: domain },
        { url_key: PURCHASE_ORDER_PART_DETAIL_ID, url_value: p.uniqueId },
        { url_key: PURCHASE_ORDER_ID, url_value: p.contextId }
      ]
    };

    // Get the builder function for the context type, or use default
    const builder = TASK_DATA_BUILDERS[contextType];
    if (!builder) {
      // Default builder with common entries only
      commonLoggerObj.message = `No specific builder found for contextType: ${contextType}, using default`;
      logger.info(createLogMessageObj(commonLoggerObj));
      return [
        { key: KEYS[contextType], value: payload.uniqueId },
        { url_key: DOMAIN, url_value: vanityDomain },
        { url_key: PURCHASE_ORDER_PART_DETAIL_ID, url_value: payload.uniqueId },
        { url_key: PURCHASE_ORDER_ID, url_value: payload.contextId }
      ];
    }

    return builder(payload, vanityDomain, contextType);
  };

  /**
   * Function Name: createSubTask
   * Classification : Confidential
   * Params: payload, department, contextType, contextId, projectInstanceId, correlationId
   * Description: This private method creates a sub-task for an existing project instance.
   * Author: Venkata Surya
   * Created Date:2025-10-
   */
  createSubTask = async ({
    payload,
    department,
    contextType,
    contextId,
    projectInstanceId,
    correlationId,
    db,
    dynamicDepartment = true,
    parentTaskId,
    defaultStatus,
    dynamicStatusMapping = false
  }) => {
    const { tenantKey, roleId, userId } = payload;
    const methodName = CREATE_SUB_TASK_SERVICE;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      // Logger start
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      let departments = [];
      let departmentHeadRole = null;
      let departmentReviewerRole = null;
      payload.creatorUserId = userId || payload.createdBy;
      // Fetch current status
      const { data: projectInstance } = await microServiceAPICall(
        payload,
        null,
        `${fetchProjectInstanceUrl}${projectInstanceId}`,
        GET,
        correlationId
      );
      if (dynamicDepartment) {
        const creatorDepartment = await workflowActionRepository.findUserDepartment(
          {
            eqms_tenant_key: tenantKey,
            fk_eqms_organization_id: payload.orgId ?? payload.organizationId,
            id: payload.creatorUserId,
            status: ACTIVE
          },
          db,
          correlationId
        );
        const firstDepartment = creatorDepartment?.[0];
        const creatorDepartmentId =
          firstDepartment?.eqms_organization_employee?.fk_eqms_organization_department_id;
        const creatorDepartmentName =
          firstDepartment?.eqms_organization_employee?.eqms_organization_department
            ?.department_name;
        if (creatorDepartmentId.length === ZERO) {
          commonLoggerObj.message = FAILED_TO_FETCH_USER_DEPARTMENT_DETAILS;
          const endLog = createLogMessageObj(commonLoggerObj);
          logger.info(endLog);
          throw errorHelpers.setErrorObj(BAD_REQUEST, FAILED_TO_FETCH_USER_DEPARTMENT_DETAILS);
        }
        departments = [creatorDepartmentId];
        departments = departments.filter(Boolean);
        //GET the Department reviewer role for the department sending in the department name
        departmentReviewerRole = await this.fetchDepartmentHeadRole({
          payload,
          correlationId,
          userDepartment: creatorDepartmentName,
          db,
          roleSuffix: REVIEWER_SUFFIX
        });
        //GET the Department Head role for the department sending in the department name
        departmentHeadRole = await this.fetchDepartmentHeadRole({
          payload,
          correlationId,
          userDepartment: creatorDepartmentName,
          db,
          roleSuffix: TEAM_HEAD_SUFFIX
        });
      }
      const vanityDomain = await this.fetchVanityDomain(payload, correlationId);
      const taskId = parentTaskId || extractParentTaskId(projectInstance);
      const taskDataEntries = this.buildTaskDataEntries(payload, contextType, vanityDomain);
      const bodyData = createTaskPayload({
        projectInstanceId,
        departmentId: departments.length ? departments : department,
        taskName: `${TASK_NAME[contextType]}${contextId}-${payload.uniqueId}`,
        taskDataEntries,
        parentTaskId: taskId,
        workflowTransitions: projectInstance[0].workflow_transitions,
        creatorRole: roleId,
        headRole: departmentHeadRole,
        reviewerRole: departmentReviewerRole,
        defaultStatus: defaultStatus ?? undefined,
        taskUrl: TASK_URL[contextType],
        dynamicStatusMapping
      });
      const response = await microServiceAPICall(
        payload,
        bodyData,
        createSubTaskUrl,
        POST,
        correlationId
      );
      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
  /**
   * Function Name: fetchTaskId
   * Classification : Confidential
   * Description: Function to fetchTaskId
   * Created Date:2025-10-08
   * Author: Venkata Surya
   */
  fetchTaskId = async (payload, correlationId) => {
    const methodName = CREATE_SUB_TASK_SERVICE;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      // Logger start
      const messageObj = {
        process: INSERT,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      // Fetch current status
      const { contextType, uniqueId, projectInstanceId, contextId } = payload;
      const taskDataToUse = [
        {
          key: KEYS[contextType],
          value: uniqueId || contextId
        }
      ];
      const requestBody = {
        project_instance_id: projectInstanceId,
        task_data: taskDataToUse
      };
      const {
        data: [taskData]
      } = await microServiceAPICall(payload, requestBody, fetchSubTaskDataUrl, POST, correlationId);

      const taskId = taskData?.task_id;
      payload.taskId = taskId;
      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return taskId;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to async
   * Created Date:2025-10-08
   * Author: Venkata Surya
   */
  async modifyWorkflowAction(payload, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: MODIFY_WORKFLOW_ACTION,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const { newStatusId, contextId } = payload;

      // Logger start
      commonLoggerObj.message = START({
        action: UPDATE,
        moduleName: MODULE_NAME,
        type: SERVICE
      });
      logger.info(createLogMessageObj(commonLoggerObj));

      // Fetch project instance
      const instances = await workflowActionRepository.fetchProjectInstanceRepository(
        payload,
        correlationId,
        prisma
      );
      if (!instances.length) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, INSTANCE_NOT_FOUND);
      }
      const { projectInstanceId } = instances[0];
      // Fetch task details
      const { taskId } = await this.fetchTaskDetails(payload, projectInstanceId, correlationId);
      payload.taskId = taskId;
      payload.checkUserPermissionFlag = payload.checkUserPermissionFlag ?? true;
      if (payload.checkUserPermissionFlag === true) {
        // Update workflow transition
        payload.formId = await workflowActionRepository.findFormTypeByMenuId(
          correlationId,
          prisma,
          payload
        );
        const checkUserPermission =
          await workflowActionRepository.fetchFormOwnerByFormIdAndUniqueId(
            payload,
            correlationId,
            prisma
          );
        if (checkUserPermission === payload.userId) {
          throw errorHelpers.setErrorObj(BAD_REQUEST, SAME_USER_CANNOT_PERFORM_ACTION);
        }
      }
      const response = await microServiceAPICall(
        payload,
        {
          project_instance_id: projectInstanceId,
          new_status_id: newStatusId,
          comment: payload.comment,
          trigger_user_id: payload.reviewer,
          task_id: taskId
        },
        updateTransitionUrl,
        POST,
        correlationId
      );

      const statusName = toSlug(response.data.statusName);

      // Handle comment updates
      await this.handleCommentUpdate(payload, taskId, statusName, projectInstanceId, correlationId);

      // Handle document generation
      await this.handleDocumentGeneration(payload, statusName, contextId, correlationId, prisma);

      // Logger end
      commonLoggerObj.message = END({
        process: UPDATE,
        moduleName: MODULE_NAME,
        type: SERVICE
      });
      logger.info(createLogMessageObj(commonLoggerObj));
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
  /**
   * Function Name: generateDocumentForTemplate
   * Classification : Confidential
   * Params: payload, correlationId, prisma, template, taskId, contextId, contextType
   * Description: Generates a document for a specific template
   * Author: Venkata Surya
   * Created Date:2025-10-08
   */
  generateDocumentForTemplate = async (
    payload,
    correlationId,
    prisma,
    template,
    taskId,
    contextId,
    context
  ) => {
    const { documentTemplateId, templateName, templateContextType } = template;
    if (!documentTemplateId) {
      return null;
    }

    try {
      const contextType = templateContextType || context;
      const contextKey = CONTEXT_CONDITIONS[contextType];
      if (!contextKey) {
        throw new Error(INVALID_CONTEXT_KEY);
      }
      if (contextType === DEVIATION_NOTE_TEMPLATE) {
        const deviationNote = await this.validateDocumentGenerationForDeviationNote(
          payload,
          correlationId,
          prisma
        );

        if (!deviationNote) {
          return null;
        }
      }

      const documentGeneration = await microServiceAPICall(
        payload,
        {
          [contextKey]: contextId,
          version_type: payload.version_type || MINOR,
          chosen_id: contextId,
          chosen_type: CHOSEN_TYPE[contextType],
          record_name: `${CHOSEN_TYPE[contextType]}-${contextId}-${templateName}`,
          water_mark_text: payload.water_mark_text
        },
        `${generateRecordUrl}${documentTemplateId}`,
        POST,
        correlationId
      );

      if (!documentGeneration?.data) {
        logger.error(`${DOCUMENT_GENERATION_ERROR_MESSAGE} ${templateName}`);
        throw new Error(`${DOCUMENT_GENERATION_ERROR_MESSAGE} ${templateName}`);
      }

      const { file_history_id, record_id, template_history_id } = documentGeneration.data;
      const ownerId = await workflowActionRepository.fetchOwnerIdByFormId(
        {
          ...payload,
          formId: payload.formId
        },
        correlationId,
        prisma
      );

      let comments = null;
      if (taskId) {
        //Fetch comments for a task Id
        const { data } = await microServiceAPICall(
          payload,
          null,
          `${fetchCommentUrl}${taskId}`,
          GET,
          correlationId
        );
        comments = data;
      }
      const documentNumber = await this.getNomenclatureDocumentNumber({
        payload,
        correlationId,
        prisma,
        templateName,
        contextId
      });
      const insertMetadata = async () => {
        await microServiceAPICall(
          payload,
          {
            file_history_id,
            record_id,
            template_history_id,
            version_type: payload.version_type || MINOR,
            chosen_id: contextId,
            chosen_type: CHOSEN_TYPE[contextType],
            verification_type: payload?.verification_type || SYSTEM_GENERATED,
            comments,
            meta_data: {
              document_number: documentNumber,
              document_name: templateName,
              [KEYS[contextType]]: contextId,
              product_name: INSTANCE_NAME[contextType],
              owner: ownerId
            }
          },
          recordMetaDataPath,
          POST,
          correlationId
        );
      };
      await insertMetadata();
      return {
        templateName,
        documentData: documentGeneration.data
      };
    } catch (error) {
      logger.error(`${DOCUMENT_GENERATION_FAILED} ${templateName}:`, error);
      throw error;
    }
  };

  /**
   * Function Name: fetchTaskIdByProjectInstance
   * Classification : Confidential
   * Params: payload, correlationId, projectInstanceId, contextType, contextId
   * Description: Fetches task ID for a given project instance and context
   * Author: Venkata Surya
   * Created Date:2025-10-08
   */
  fetchTaskIdByProjectInstance = async (
    payload,
    correlationId,
    projectInstanceId,
    contextType,
    contextId
  ) => {
    if (!projectInstanceId || !contextType || !contextId) {
      return null;
    }
    try {
      const taskDataToUse = [
        {
          key: KEYS[contextType],
          value: contextId
        }
      ];
      const requestBody = {
        project_instance_id: projectInstanceId,
        task_data: taskDataToUse
      };
      const {
        data: [taskData]
      } = await microServiceAPICall(payload, requestBody, fetchSubTaskDataUrl, POST, correlationId);
      return taskData?.task_id || null;
    } catch (error) {
      logger.error(`Error fetching task ID: ${error.message}`);
      return null;
    }
  };

  /**
   * Function Name: initiateDocumentGeneration
   * Classification : Confidential
   * Params: payload, correlationId, prisma
   * Description: Initiates document generation for all templates associated with a form
   * Author: Venkata Surya
   * Created Date:2025-10-08
   */
  async initiateDocumentGeneration(payload, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INITIATE_DOCUMENT_GENERATION,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const { contextId, contextType, projectInstanceId } = payload;
      const messageObj = {
        process: UPDATE,
        moduleName: INITIATE_DOCUMENT_GENERATION,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const formMenuDetails = await workflowActionRepository.findFormIdByMenuId(
        correlationId,
        prisma,
        payload
      );
      const formId = formMenuDetails?.formId;
      payload.formId = formId;
      if (!formId) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, FORM_MENU_MAPPING_NOT_FOUND);
      }

      const templateDetails = await workflowActionRepository.findTemplateIdByFormId(
        correlationId,
        prisma,
        { ...payload, formId }
      );
      if (templateDetails.length === 0) {
        return null;
      }
      const generatedDocuments = [];

      await Promise.all(
        contextId.map(async id => {
          const taskId = await this.fetchTaskIdByProjectInstance(
            payload,
            correlationId,
            projectInstanceId,
            contextType,
            id
          );

          const results = await Promise.all(
            templateDetails.map(template =>
              this.generateDocumentForTemplate(
                payload,
                correlationId,
                prisma,
                template,
                taskId,
                id,
                contextType
              )
            )
          );

          results.forEach(result => {
            if (result) generatedDocuments.push(result);
          });
        })
      );

      //-----logger end--------//
      commonLoggerObj.message = END({
        process: UPDATE,
        moduleName: INITIATE_DOCUMENT_GENERATION,
        type: SERVICE
      });
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      //--------------//
      return generatedDocuments.length > 0 ? generatedDocuments : null;
    } catch (error) {
      //------logger error--------//
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
  /**
   * Function Name: fetchWorkFlowIdByProjectInstanceId
   * Classification : Confidential
   * Description: Function to fetchWorkFlowIdByProjectInstanceId
   * Created Date:2025-10-08
   * Author: Venkata Surya
   */
  fetchWorkFlowIdByProjectInstanceId = async (payload, correlationId) => {
    /**
     * Function Name: fetchWorkFlowIdByProjectInstanceId
     * Classification : Confidential
     * Params: payload, correlationId, db
     * Description: Get the data from the service and pass to repository to fetch
                    project instance id data
     * Author: Venkata Surya
     * Created: 2025-10-08
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_WORKFLOW_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      const { projectInstanceId } = payload;
      const result = await microServiceAPICall(
        payload,
        null,
        `${fetchWorkflowId}${projectInstanceId}`,
        methodConstants.GET,
        correlationId
      );
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * Function Name: fetchAbacPermissions
   * Classification : Confidential
   * Description: Function to fetchAbacPermissions
   * Created Date:2025-10-08
   * Author: Venkata Surya
   */
  fetchAbacPermissions = async (payload, correlationId, fallBackTaskId = null) => {
    /**
     * Function Name: fetchAbacPermissions
     * Classification : Confidential
     * Params: payload, correlationId, db
     * Description: Get the data from the service and pass to repository to fetch
                    project instance id data
     * Author: Venkata Surya
     * Created:2025-10-08
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_ABAC_PERMISSIONS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const { contextType, contextId, uniqueId } = payload;
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      const { projectInstanceId, menuId, orgId, organizationId } = payload;
      payload.orgId = orgId || organizationId;
      const taskDataToUse = [
        {
          key: KEYS[contextType],
          value: uniqueId || contextId
        }
      ];
      const requestBody = {
        project_instance_id: projectInstanceId,
        task_data: taskDataToUse
      };
      const {
        data: [taskData]
      } = await microServiceAPICall(payload, requestBody, fetchSubTaskDataUrl, POST, correlationId);
      const taskId = taskData?.task_id || fallBackTaskId;
      payload.taskId = taskId;
      const result = await microServiceAPICall(
        payload,
        {
          project_instance_id: +projectInstanceId,
          menu_id: menuId,
          context_instance_id: uniqueId || contextId,
          entity_type: FORM_ENTITY_TYPE,
          context_type: contextType,
          task_id: taskId
        },
        fetchPermissionUrl,
        POST,
        correlationId
      );

      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * Function Name: fetchPermissionsForMenu
   * Classification : Confidential
   * Description: Function to fetchPermissionsForMenu
   * Created Date:2025-10-08
   * Author: Venkata Surya
   */
  fetchPermissionsForMenu = async (
    data,
    menuId,
    dynamicTask = false,
    includeCurrentStatus = false
  ) => {
    /**
     * Function Name: fetchPermissionsForMenu
     * Classification : Confidential
     * Params: payload, correlationId, db
     * Description: Fetches ABAC and workflow permission for a menu Id
     * Author: Venkata Surya
     * Created:  2025-10-08
     */
    const { correlationId, payload, prisma } = data;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_PERMISSION_FOR_MENU,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      payload.menuId = menuId;
      const { orgId } = payload;
      payload.orgId = orgId || payload.organizationId;
      const workflowResult = await this.fetchCurrentStatusForWorkflow(
        { correlationId, payload, prisma },
        dynamicTask,
        includeCurrentStatus
      );
      const { taskId, currentStatus } = this.extractTaskIdAndCurrentStatus(
        workflowResult,
        includeCurrentStatus
      );
      const { taskComments, reviewerList } = await this.fetchTaskCommentsAndReviewers(
        taskId,
        payload,
        correlationId
      );
      return this.buildPermissionsResponse(
        payload,
        correlationId,
        taskId,
        taskComments,
        reviewerList,
        includeCurrentStatus,
        currentStatus
      );
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  extractTaskIdAndCurrentStatus = (result, includeCurrentStatus) => {
    if (includeCurrentStatus && result) {
      return { taskId: result.taskId, currentStatus: result.currentStatusName };
    }
    return { taskId: result, currentStatus: null };
  };

  /**
   * @confidential
   * Function Name: fetchTaskCommentsAndReviewers
   * Classification : Confidential
   * @description Fetches task comments and reviewer list for a given task ID
   * @async
   * @function fetchTaskCommentsAndReviewers
   * @author Venkata Surya
   * @created 2025-01-15
   * @param {string|null} taskId - The task ID to fetch comments for
   * @param {Object} payload - The payload object containing project instance ID
   * @param {string} correlationId - A unique identifier for tracking the request
   * @returns {Promise<Object>} - A promise that resolves to an object with
   * taskComments and reviewerList arrays
   */
  fetchTaskCommentsAndReviewers = async (taskId, payload, correlationId) => {
    let taskComments = [];
    let reviewerList = [];
    if (taskId && payload.projectInstanceId) {
      const { data: comments } = await microServiceAPICall(
        payload,
        null,
        `${PMS_SERVICE_URL}${WORKFLOW_FETCH_COMMENTS_PATH}${taskId}`,
        GET,
        correlationId
      );
      taskComments = comments || [];
      const { data: reviewer } = await microServiceAPICall(
        payload,
        null,
        `${fetchReviewerList}${payload.projectInstanceId}`,
        GET,
        correlationId
      );
      reviewerList = reviewer || [];
    }
    return { taskComments, reviewerList };
  };

  /**
   * @confidential
   * Function Name: buildPermissionsResponse
   * Classification : Confidential
   * @description Builds the permissions response object with action control and task info
   * @function buildPermissionsResponse
   * @author Venkata Surya
   * @created 2025-01-15
   * @param {Object} payload - The payload object containing project instance ID
   * @param {string} correlationId - A unique identifier for tracking the request
   * @param {string|null} taskId - The task ID
   * @param {Array} taskComments - Array of task comments
   * @param {Array} reviewerList - Array of reviewers
   * @param {boolean} includeCurrentStatus - Flag to include current status in response
   * @param {Object|null} currentStatus - The current status object
   * @returns {Promise<Object>} - A promise that resolves to the permissions response object
   */
  buildPermissionsResponse = async (
    payload,
    correlationId,
    taskId,
    taskComments,
    reviewerList,
    includeCurrentStatus,
    currentStatus
  ) => {
    if (payload.projectInstanceId) {
      const abacPermission = await this.fetchAbacPermissions(payload, correlationId, taskId);
      const taskInfo = {
        task_id: taskId,
        task_comments: taskComments,
        reviewer_list: reviewerList
      };
      const response = {
        action_control: abacPermission?.data,
        task_info: taskInfo
      };
      if (includeCurrentStatus && currentStatus) {
        response.current_status = currentStatus;
      }
      return response;
    }
    const response = { action_control: null, task_info: {} };
    if (includeCurrentStatus && currentStatus) {
      response.current_status = currentStatus;
    }
    return response;
  };

  collectApprovedEntityIds = (projectInstanceData, payload) => {
    // Extract approved employee IDs from project instance data
    const approvedEntityIds = new Set();

    if (projectInstanceData.length === ZERO) {
      return approvedEntityIds;
    }

    projectInstanceData.forEach(projectInstance => {
      this.collectApprovedEntityIdsFromProjectInstance(approvedEntityIds, projectInstance, payload);
    });

    return approvedEntityIds;
  };

  collectApprovedEntityIdsFromProjectInstance = (approvedEntityIds, projectInstance, payload) => {
    const taskGroups = projectInstance.task_group_assignments;
    if (!taskGroups || taskGroups.length === ZERO) {
      return;
    }

    taskGroups.forEach(taskGroup => {
      this.collectApprovedEntityIdsFromTaskGroup(approvedEntityIds, taskGroup, payload);
    });
  };

  collectApprovedEntityIdsFromTaskGroup = (approvedEntityIds, taskGroup, payload) => {
    const tasks = taskGroup.tasks;
    if (!tasks || tasks.length === ZERO) {
      return;
    }

    tasks.forEach(task => {
      this.collectApprovedEntityIdsFromTask(approvedEntityIds, task, payload);
    });
  };

  collectApprovedEntityIdsFromTask = (approvedEntityIds, task, payload) => {
    // Check if task has data and the key matches entity_creation_id
    const taskDataList = task.task_data;
    if (!taskDataList || taskDataList.length === ZERO) {
      return;
    }

    const isApprovedStatus = toSlug(task.task_status_name) === payload.workFlowStatus;
    if (!isApprovedStatus) {
      return;
    }

    taskDataList.forEach(taskData => {
      const entityId = this.getEntityIdFromTaskData(taskData, payload);
      if (!isNaN(entityId)) {
        approvedEntityIds.add(entityId);
      }
    });
  };

  getEntityIdFromTaskData = (taskData, payload) => {
    // Compare the key with employee_creation_id and extract enity ID from value
    const isMatchingKey =
      (taskData.key === payload.key && taskData.value) ||
      (taskData.url_key === payload.key && taskData.url_value);
    if (!isMatchingKey) {
      return NaN;
    }

    return parseInt(taskData.value || taskData.url_value);
  };

  /**
   * Function Name: filterApprovedData
   * Classification : Confidential
   * Params: actualData, projectInstanceData, field
   * Description: This method filters the data to return only approved records
   *             by comparing the key with the entity ID in task data value and
   *             checking task status.
   * Author: Venkata Surya
   * Created Date: 2025-10-08
   * Modified Date:
   */
  filterApprovedData = async (actualData, payload, projectInstanceData, field, correlationId) => {
    const methodName = FILTER_DATA;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const approvedEntityIds = this.collectApprovedEntityIds(projectInstanceData, payload);
      // Filter data to return only approved records
      const approvedData = actualData.filter(data => approvedEntityIds.has(data[field]));
      return approvedData;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * Function Name: addFormOwner
   * Classification : Confidential
   * Description: Function to addFormOwner
   * Created Date:2025-10-08
   * Author: Venkata Surya
   */
  addFormOwner = async (payload, correlationId, prisma) => {
    /**
     * Function Name: addFormOwner
     * Classification : Confidential
     * Params: payload, correlationId, db
     * Description: Get the data from the service and pass to repository to fetch
                    and call the external api to insert owner of the form
     * Author: Venkata Surya
     * Created:  2025-10-08
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: ADD_OWNER,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      const { contextId, contextType, userId, organizationId } = payload;
      payload.orgId = organizationId || payload.orgId;
      const formMenuDetails = await workflowActionRepository.findFormIdByMenuId(
        correlationId,
        prisma,
        payload
      );

      const formId = formMenuDetails?.formId;
      const result = await microServiceAPICall(
        payload,
        {
          object_type: FORM_ENTITY_TYPE,
          entity_id: [formId],
          context_type: contextType,
          context_instance_id: payload.uniqueId || contextId,
          owner_id: userId
        },
        `${addOwnerUrl}`,
        POST,
        correlationId
      );
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };

  insertWorkflowContext = async ({ payload, correlationId, db }) => {
    /**
     * Function Name: insertWorkflowContext
     * Classification : Confidential
     * Params:payload, correlationId, db
     * Description: Insert workflow context data to context table
     * Author: Venkata Surya
     * Created:  10-09-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_WORKFLOW_CONTEXT,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      const {
        tenantKey,
        organizationId,
        projectInstanceId,
        userId,
        contextType,
        contextId,
        createdBy
      } = payload;
      payload.orgId = organizationId || payload.orgId;
      const moduleId = await workflowActionRepository.fetchModuleBySlug(
        {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.orgId,
          module_slug: 'sales',
          status: ACTIVE
        },
        db,
        correlationId
      );
      const result = await microServiceAPICall(
        payload,
        {
          object_type: 'module',
          entity_id: [moduleId],
          context_type: contextType,
          context_instance_id: contextId,
          owner_id: userId || createdBy
        },
        `${addOwnerUrl}`,
        POST,
        correlationId
      );

      await workflowActionRepository.insertModuleContext(
        {
          tenantKey,
          orgId: payload.organizationId || payload.orgId,
          projectInstanceId,
          objectId: result.data[0].object_id,
          userId
        },
        correlationId,
        db
      );
      return result.data[0].object_id;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * @confidential
   * Function Name: updateToInProgressStatus
   * Classification : Confidential
   * @description Updates workflow action status to in progress from specific statuses.
   * Validates current status and transitions to in progress if allowed.
   * @async
   * @function updateToInProgressStatus
   * @author Venkata Surya
   * @created 15-10-2025
   * @param {Object} payload - The payload object containing user and context information
   * @param {string} payload.userId - The user ID performing the action
   * @param {string} payload.orgId - The organization ID (optional, can use organizationId)
   * @param {string} payload.organizationId - The organization ID (optional, can use orgId)
   * @param {string} correlationId - A unique identifier for tracking the request
   * @param {Object} prisma - Prisma ORM instance to interact with the database
   * @returns {Promise<null>} - Returns null on successful completion
   * @throws {Error} - Throws an error if workflow fetch fails, instance not found,
   * or status update fails
   */
  async updateToInProgressStatus(payload, correlationId, prisma) {
    // Initialize logger context for correlation and module tracking
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_TO_IN_PROGRESS_STATUS,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const { userId } = payload;

      // Log the start of the update operation
      commonLoggerObj.message = START({ action: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));

      // Normalize organization ID in payload for downstream usage
      payload.orgId = payload.orgId || payload.organizationId;

      // Define allowed transition statuses for in progress
      const transitionStatuses = [YET_TO_START, CEO_REJECTED, REVIEWER_REJECTED, REJECTED];

      // Process workflow status update with status validation
      await this.processWorkflowStatusUpdate(
        payload,
        userId,
        correlationId,
        prisma,
        commonLoggerObj,
        transitionStatuses
      );

      // Log the successful completion of the operation
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));

      return null;
    } catch (error) {
      // Log any errors before rethrowing for upstream handling
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  }

  /**
   * @confidential
   * Function Name: updateToReopen
   * Classification : Confidential
   * @description Updates workflow action status to reopen when current status is approved.
   * Fetches current status for workflow, validates if status is approved,
   * and updates workflow action accordingly.
   * @async
   * @function updateToReopen
   * @author Venkata Surya
   * @created 15-10-2025
   * @param {Object} payload - The payload object containing user and context information
   * @param {string} payload.userId - The user ID performing the action
   * @param {string} payload.orgId - The organization ID (optional, can use organizationId)
   * @param {string} payload.organizationId - The organization ID (optional, can use orgId)
   * @param {string} correlationId - A unique identifier for tracking the request
   * @param {Object} prisma - Prisma ORM instance to interact with the database
   * @returns {Promise<null>} - Returns null on successful completion
   * @throws {Error} - Throws an error if workflow fetch fails, instance not found,
   * or status update fails
   */
  async updateToReopen(payload, correlationId, prisma) {
    // Initialize logger context for correlation and module tracking
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_TO_REOPEN,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const userId = payload.userId || payload.createdBy;

      // Log the start of the update operation
      commonLoggerObj.message = START({ action: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));

      // Normalize organization ID in payload for downstream usage
      payload.orgId = payload.orgId || payload.organizationId;

      // Fetch current status for workflow with includeCurrentStatus flag
      const workflowResult = await this.fetchCurrentStatusForWorkflow(
        { correlationId, payload, prisma },
        false,
        true
      );

      // Validate workflow result and current status
      if (!this.validateWorkflowStatusForReopen(workflowResult, commonLoggerObj)) {
        return null;
      }

      // Process workflow status update if conditions are met
      await this.processReopenWorkflowUpdate(
        payload,
        userId,
        correlationId,
        prisma,
        commonLoggerObj
      );

      // Log the successful completion of the operation
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));

      return null;
    } catch (error) {
      // Log any errors before rethrowing for upstream handling
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  }

  /**
   * @confidential
   * Function Name: validateWorkflowStatusForReopen
   * Classification : Confidential
   * @description Validates workflow result and checks if current status is approved
   * @function validateWorkflowStatusForReopen
   * @author Venkata Surya
   * @created 15-10-2025
   * @param {Object|null} workflowResult - The workflow result object with currentStatusName
   * @param {Object} commonLoggerObj - Logger object for logging operations
   * @returns {boolean} - Returns true if status is valid and approved, false otherwise
   */
  validateWorkflowStatusForReopen(workflowResult, commonLoggerObj) {
    // If no workflow result found, return false
    if (!workflowResult) {
      commonLoggerObj.message = `${LOGGER_MESSAGES.WORKFLOW_RESULT_NOT_FOUND}. Validation failed.`;
      logger.info(createLogMessageObj(commonLoggerObj));
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));
      return false;
    }

    const { currentStatusName } = workflowResult;
    if (!currentStatusName) {
      commonLoggerObj.message = `${LOGGER_MESSAGES.CURRENT_STATUS_NAME_MISSING}. Validation failed.`;
      logger.info(createLogMessageObj(commonLoggerObj));
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));
      return false;
    }

    // Slugify current status name and check if it matches approved status
    const currentStatusNameSlug = toSlug(currentStatusName);
    if (currentStatusNameSlug !== APPROVED) {
      commonLoggerObj.message =
        `${LOGGER_MESSAGES.CURRENT_STATUS_NOT_APPROVED}. Current status: ${currentStatusName} ` +
        `(slug: ${currentStatusNameSlug}). Expected status: ${APPROVED}. Validation failed.`;
      logger.info(createLogMessageObj(commonLoggerObj));
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));
      return false;
    }

    commonLoggerObj.message =
      `${LOGGER_MESSAGES.WORKFLOW_STATUS_VALIDATION_SUCCESS}. ` +
      `Current status: ${currentStatusName} (slug: ${currentStatusNameSlug}).`;
    logger.info(createLogMessageObj(commonLoggerObj));
    return true;
  }

  /**
   * @confidential
   * Function Name: processReopenWorkflowUpdate
   * Classification : Confidential
   * @description Processes workflow status update for reopen operation
   * @async
   * @function processReopenWorkflowUpdate
   * @author Venkata Surya
   * @created 15-10-2025
   * @param {Object} payload - The payload object containing user and context information
   * @param {string} userId - The user ID performing the action
   * @param {string} correlationId - A unique identifier for tracking the request
   * @param {Object} prisma - Prisma ORM instance to interact with the database
   * @param {Object} commonLoggerObj - Logger object for logging operations
   * @returns {Promise<void>} - Resolves when update is complete
   * @throws {Error} - Throws an error if instance not found or update fails
   */
  async processReopenWorkflowUpdate(payload, userId, correlationId, prisma, commonLoggerObj) {
    // Define allowed transition status for reopen (only from approved)
    const transitionStatuses = [APPROVED];

    // Process workflow status update with status validation
    await this.processWorkflowStatusUpdate(
      payload,
      userId,
      correlationId,
      prisma,
      commonLoggerObj,
      transitionStatuses
    );
  }

  /**
   * @confidential
   * Function Name: processWorkflowStatusUpdate
   * Classification : Confidential
   * @description Common method to process workflow status updates.
   * Fetches form type, project instance, gets possible status transitions,
   * and updates workflow if current status matches allowed transitions.
   * @async
   * @function processWorkflowStatusUpdate
   * @author Venkata Surya
   * @created 15-10-2025
   * @param {Object} payload - The payload object containing user and context information
   * @param {string} userId - The user ID performing the action
   * @param {string} correlationId - A unique identifier for tracking the request
   * @param {Object} prisma - Prisma ORM instance to interact with the database
   * @param {Object} commonLoggerObj - Logger object for logging operations
   * @param {Array<string>} allowedStatuses - Array of allowed status slugs for transition
   * @returns {Promise<void>} - Resolves when update is complete or skipped
   * @throws {Error} - Throws an error if instance not found or update fails
   */
  async processWorkflowStatusUpdate(
    payload,
    userId,
    correlationId,
    prisma,
    commonLoggerObj,
    allowedStatuses
  ) {
    // Fetch form type and project instance concurrently to optimize performance
    const fetchFormTypePromise = workflowActionRepository.findFormTypeByMenuId(
      correlationId,
      prisma,
      payload
    );
    const fetchProjectInstancePromise = workflowActionRepository.fetchProjectInstanceRepository(
      payload,
      correlationId,
      prisma
    );
    const [formType, projectInstance] = await Promise.all([
      fetchFormTypePromise,
      fetchProjectInstancePromise
    ]);

    // If form type requires processing, validate project instance exists
    if (formType !== numbers.ONE) {
      commonLoggerObj.message = LOGGER_MESSAGES.FORM_TYPE_NOT_ONE_SKIP_PROCESS;
      const infoLog = createLogMessageObj(commonLoggerObj);
      logger.info(infoLog);
      return;
    }

    if (!projectInstance.length) {
      throw errorHelpers.setErrorObj(BAD_REQUEST, INSTANCE_NOT_FOUND);
    }

    const { projectInstanceId } = projectInstance[0];
    payload.projectInstanceId = projectInstanceId;

    // Retrieve possible status URL for the workflow action
    const possibleStatusUrl = await this.getPossibleStatus(
      payload,
      projectInstanceId,
      userId,
      correlationId,
      prisma
    );

    // Call microservice to get possible status transitions
    const response = await microServiceAPICall(
      payload,
      null,
      possibleStatusUrl,
      GET,
      correlationId
    );
    if (response.data === null) {
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));
      return;
    }

    // Normalize and check response data for updating status accordingly
    response.data = Array.isArray(response.data) ? response.data : [response.data];
    if (!response.data.length) {
      commonLoggerObj.message = END({ process: UPDATE, moduleName: MODULE_NAME, type: SERVICE });
      logger.info(createLogMessageObj(commonLoggerObj));
      return;
    }

    const { current_status_name, new_status_id } = response.data.shift();
    const currentStatusNameSlug = toSlug(current_status_name);

    // Update workflow action only if current status matches allowed transitions
    if (allowedStatuses.includes(currentStatusNameSlug)) {
      payload.newStatusId = new_status_id;
      await this.modifyWorkflowAction(payload, correlationId, prisma);
    }
  }

  async createInstanceWithFormOwner(
    payload,
    correlationId,
    prisma,
    menuSlug,
    createInstance = false
  ) {
    //logger init
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: CREATE_INSTANCE_WITH_FORM_OWNER,
      type: INFO,
      moduleName: MODULE_NAME
    };
    //
    try {
      //------logger start--------//
      commonLoggerObj.message = START({
        action: INSERT,
        moduleName: MODULE_NAME,
        type: SERVICE
      });
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      payload.orgId = payload.orgId || payload.organizationId;
      const menuId = await getMenuPermissionsStrict(correlationId, menuSlug);
      payload.menuId = menuId;
      await this.addFormOwner(payload, correlationId, prisma);
      if (createInstance) {
        await this.createInstanceService(payload, correlationId, prisma);
      }
      //-----logger end--------//
      commonLoggerObj.message = END({
        process: INSERT,
        moduleName: MODULE_NAME,
        type: SERVICE
      });
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      //--------------//
      return null;
    } catch (error) {
      //------logger error--------//
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
  getPossibleStatus = async (payload, projectInstanceId, userId, correlationId, prisma) => {
    let possibleStatusUrl;

    if ((payload.contextType && payload.contextId) || payload.taskData) {
      const taskId = await this.fetchTaskId(payload, correlationId, prisma);
      if (taskId) {
        possibleStatusUrl =
          `${PMS_SERVICE_URL}${WORKFLOW_FETCH_ALL_POSSIBLE_STATUS_URL}` +
          `${projectInstanceId}${USER_ID}${userId}${TASK_ID}${taskId}`;
      } else {
        possibleStatusUrl =
          `${PMS_SERVICE_URL}${WORKFLOW_FETCH_ALL_POSSIBLE_STATUS_URL}` +
          `${projectInstanceId}${USER_ID}${userId}`;
      }

      payload.subTaskId = taskId;
    } else {
      possibleStatusUrl =
        `${PMS_SERVICE_URL}${WORKFLOW_FETCH_ALL_POSSIBLE_STATUS_URL}` +
        `${projectInstanceId}${USER_ID}${userId}`;
    }
    return possibleStatusUrl;
  };

  /**
   * Function Name: checkObjectsExist
   * Classification : Confidential
   * Description: Function to check if objects exist for given entity IDs,
   * context type and context instance
   * Created Date: 18-09-2025
   * Author: Venkata Surya
   */
  async checkObjectsExist(payload, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: CHECK_OBJECTS_EXIST,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Logger start
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { entityIds, contextType, contextId } = payload;

      if (!Array.isArray(entityIds) || !entityIds.length) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, ENTITY_IDS_REQUIRED);
      }

      if (!contextType || !contextId) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, CONTEXT_REQUIRED);
      }

      // Call repository to fetch object context records
      const results = await workflowActionRepository.checkObjectsExist(
        {
          entityIds,
          contextType,
          contextId,
          tenantKey: payload.tenantKey,
          orgId: payload.organizationId || payload.orgId
        },
        correlationId,
        prisma
      );

      // Business Logic: Separate existing and non-existing objects
      // Convert the results to just the entity_ids that are available
      const existingEntityIds = results.map(result => result.eqms_object.entity_id);

      // Separate existing and non-existing objects
      const existingObjects = [];
      const nonExistingObjects = [];

      // Loop through the provided entityIds and compare with the existing ones
      entityIds.forEach(entityId => {
        if (existingEntityIds.includes(entityId)) {
          existingObjects.push(entityId); // Entity ID with an object
        } else {
          nonExistingObjects.push(entityId); // Entity ID without an object
        }
      });

      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return {
        existingObjects,
        nonExistingObjects
      };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Function Name: getFormIdsBySlug
   * Classification : Confidential
   * Description: Function to get form IDs for given form slugs
   * Created Date: 18-09-2025
   * Author: Venkata Surya
   */
  async getFormIdsBySlug(payload, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GET_FORM_IDS_BY_SLUG,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Logger start
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { formSlugs } = payload;

      if (!Array.isArray(formSlugs) || !formSlugs.length) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, FORM_SLUGS_REQUIRED);
      }

      // Call repository to fetch form IDs
      const results = await workflowActionRepository.getFormIdsBySlug(
        {
          formSlugs,
          tenantKey: payload.tenantKey,
          orgId: payload.organizationId || payload.orgId
        },
        correlationId,
        prisma
      );

      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return results;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Function Name: fetchTaskDetails
   * Classification : Confidential
   * Description: Helper function to fetch task details
   * Created Date: 18-09-2025
   * Author: Venkata Surya
   */
  async fetchTaskDetails(payload, projectInstanceId, correlationId) {
    const taskDataToUse = [
      {
        key: KEYS[payload.contextType],
        value: payload.contextId
      }
    ];
    const requestBody = {
      project_instance_id: projectInstanceId,
      task_data: taskDataToUse
    };
    payload.organizationId = payload.orgId;
    const {
      data: [taskData]
    } = await microServiceAPICall(payload, requestBody, fetchSubTaskDataUrl, POST, correlationId);

    let taskId = payload.taskId || taskData?.task_id;

    const currentStatusUrl =
      `${PMS_SERVICE_URL}${WORKFLOW_FETCH_CURRENT_STATUS_URL}` +
      `${projectInstanceId}${TASK_ID}${taskId}`;
    const currentStatus = await microServiceAPICall(
      payload,
      null,
      currentStatusUrl,
      GET,
      correlationId
    );
    const currentStatusTaskId = currentStatus.data[ZERO].task_id || {};
    const currentStatusName = currentStatus.data[ZERO].current_status_name || null;
    taskId = taskId ?? currentStatusTaskId;

    return { taskId, currentStatusName };
  }

  /**
   * @confidential
   * Function Name: validateFormCompletion
   * Classification : Confidential
   * Description: Helper function to validate if all forms are completed
   * @param {Object} payload - The payload containing project information
   * @param {string} contextType - The context type for form filtering
   * @param {string} correlationId - The correlation ID for logging
   * @param {Object} prisma - The Prisma client instance
   * @param {boolean} useDynamicForms - Flag to enable dynamic form checking (default: false)
   * @author Venkata Surya
   * @created 13-10-2025
   */

  async validateFormCompletion(payload, contextType, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: VALIDATE_FORM_COMPLETION,
      type: INFO,
      moduleName: MODULE_NAME
    };

    let formSlugs;
    const { useDynamicForms } = payload;

    if (useDynamicForms) {
      // Use dynamic form checking when flag is enabled
      formSlugs = await this.getEnabledFormsForProject(payload, contextType, correlationId, prisma);
    } else {
      // Use existing static form checking (default behavior)
      formSlugs = CONTEXT_FORMS[contextType];
    }

    const entityIds = await this.getFormIdsBySlug({ ...payload, formSlugs }, correlationId, prisma);
    const checkObjectExist = await this.checkObjectsExist(
      { ...payload, entityIds },
      correlationId,
      prisma
    );
    if (checkObjectExist.nonExistingObjects.length) {
      commonLoggerObj.message = `${COMPLETE_ALL_THE_FORM}-${checkObjectExist.nonExistingObjects}`;
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.error(endLog);
      throw errorHelpers.setErrorObj(BAD_REQUEST, COMPLETE_ALL_THE_FORM);
    }
  }

  /**
   * Function Name: handleCommentUpdate
   * Classification : Confidential
   * Description: Helper function to handle comment updates
   * Created Date: 18-09-2025
   * Author: Venkata Surya
   */
  async handleCommentUpdate(payload, taskId, statusName, projectInstanceId, correlationId) {
    if (!payload.comment) return;

    let comment_type = OWNER;
    if (statusName === REVIEWER_APPROVED || statusName === APPROVED) {
      comment_type = APPROVER;
    }

    await microServiceAPICall(
      payload,
      {
        comment_type,
        comment: payload.comment,
        user_id: payload.userId,
        role_id: payload.roleId,
        project_instance_id: projectInstanceId
      },
      `${insertCommentUrl}${taskId}`,
      POST,
      correlationId
    );
  }

  /**
   * Function Name: handleDocumentGeneration
   * Classification : Confidential
   * Description: Helper function to handle document generation
   * Created Date: 18-09-2025
   * Author: Venkata Surya
   */
  async handleDocumentGeneration(payload, statusName, contextId, correlationId, prisma) {
    if (statusName !== REVIEWER_APPROVED && statusName !== APPROVED) return;

    payload.version_type = statusName === REVIEWER_APPROVED ? MINOR : MAJOR;
    payload.verification_type = statusName === REVIEWER_APPROVED ? REVIEWED : APPROVER_APPROVED;
    payload.water_mark_text = statusName === REVIEWER_APPROVED ? DRAFT : PUBLISHED;
    payload.contextId = [contextId];
    await this.initiateDocumentGeneration(payload, correlationId, prisma);
  }
  fetchDepartmentHeadRole = async ({ payload, correlationId, userDepartment, db, roleSuffix }) => {
    /**
     * Function Name: fetchDepartmentHeadRole
     * Classification : Confidential
     * Params:payload, correlationId, userDepartment, db
     * Description: Get the user department and returns department head role id
     * Author: venkata Surya
     * Created: 10-10-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_DEPARTMENT_HEAD_ROLE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));
      const { organizationId, tenantKey } = payload;
      payload.orgId = organizationId || payload.orgId;
      // Will get by hierarchy in future
      const roleSlug = `${toSlug(userDepartment)}${roleSuffix}`;
      const whereCondition = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: payload.orgId,
        slug: roleSlug,
        status: ACTIVE_RECORD
      };
      const roleData = await workflowActionRepository.findDepartmentHeadRole(
        correlationId,
        db,
        whereCondition
      );
      if (!roleData.length) {
        commonLoggerObj.message = DEPART_HEAD_ROLE_NOT_FOUND;
        logger.info(createLogMessageObj(commonLoggerObj));
        throw errorHelpers.setErrorObj(BAD_REQUEST, DEPART_HEAD_ROLE_NOT_FOUND);
      }
      return roleData[0].role_id;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * Function Name: fetchVanityDomain
   * Classification : Confidential
   * Description: Function to fetchVanityDomain
   * Created Date: 13-10-2025
   * Author: Venkata Surya
   */
  fetchVanityDomain = async (payload, correlationId) => {
    const methodName = FETCH_VANITY_DOMAIN;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      // Logger start
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      // Fetch current status
      const { tenantKey } = payload;
      const getVanityDomain = `${getVanityUrl}${tenantKey}`;
      const {
        data: [urlData]
      } = await microServiceAPICall(payload, null, getVanityDomain, GET, correlationId);

      const domainUrl = urlData?.vanity_domain;
      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return domainUrl;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * @confidential
   * Get enabled forms for a project based on dynamic configuration
   * @param {Object} payload - The payload containing project information
   * @param {string} contextType - The context type for form filtering
   * @param {string} correlationId - The correlation ID for logging
   * @param {Object} prisma - The Prisma client instance
   * @returns {Promise<Array>} Array of enabled form slugs
   * @author Venkata Surya
   * @created 13-10-2025
   */
  async getEnabledFormsForProject(payload, contextType, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: GET_ENABLED_FORMS_FOR_PROJECT,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Logger start
      commonLoggerObj.message = START(LOGGER_MESSAGES.GETTING_ENABLED_FORMS_FOR_PROJECT);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const baseFormSlugs = [...CONTEXT_FORMS[contextType]];
      const enabledForms = [];

      for (const formSlug of baseFormSlugs) {
        // Check if this form is dynamic (conditional)
        const dynamicConfig = DYNAMIC_FORMS_CONFIG[formSlug];
        if (!dynamicConfig) {
          // Not a dynamic form, always include it
          enabledForms.push(formSlug);
          continue;
        }

        // Check if this dynamic form is enabled
        const isEnabled = await workflowActionRepository.checkFormEnabledByConfig(
          payload,
          dynamicConfig,
          correlationId,
          prisma
        );

        if (isEnabled) {
          enabledForms.push(formSlug);
        } else {
          commonLoggerObj.message = `${formSlug} ${LOGGER_MESSAGES.FORM_NOT_ENABLED_FOR_PROJECT} ${payload.projectId}`;
          const infoLog = createLogMessageObj(commonLoggerObj);
          logger.info(infoLog);
        }
      }

      // Logger end
      commonLoggerObj.message = END(LOGGER_MESSAGES.GETTING_ENABLED_FORMS_FOR_PROJECT);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return enabledForms;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
  /**
   * Fetches the nomenclature document number based on the given template name and payload.
   * The method retrieves the template ID using the template name, then makes an API call
   * to generate the document number using the fetched template ID.
   * @async
   * @function getNomenclatureDocumentNumber
   * @author Aravind Sekar
   * @param {Object} payload - The payload object containing project-related data (e.g., projectId).
   * @param {string} correlationId - A unique identifier for tracking the request across systems.
   * @param {Object} prisma - Prisma ORM instance to interact with the database
   *  (e.g., for fetching the template ID).
   * @param {string} templateName - The name of the nomenclature template to be used
   * for document generation.
   * @returns {Promise<string>} - A promise that resolves to the generated nomenclature
   * document number.
   * @throws {Error} - Throws an error if the template is not found or if the API call fails.
   */
  async getNomenclatureDocumentNumber({ payload, correlationId, prisma, templateName, contextId }) {
    try {
      // Get nomenclature template details
      const templateId = await nomenclatureRepository.fetchTemplateIdBySlug({
        correlationId,
        moduleName: MODULE_NAME,
        prisma,
        slug: toSlug(templateName),
        category: RECORD_GENERATION
      });
      if (!templateId) {
        throw errorHelpers.setErrorObj(BAD_REQUEST, `${TEMPLATE_NOT_FOUND} ${templateName}`);
      }
      const nomenclatureResponse = await microServiceAPICall(
        payload,
        { id: contextId },
        `${nomenclatureUrl}${templateId}`,
        POST,
        correlationId
      );
      const documentNumber = nomenclatureResponse?.data?.generatedId;
      return documentNumber;
    } catch (error) {
      logger.error('Error in getNomenclatureDocumentNumber:', error);
      throw error;
    }
  }

  /**
   * @confidential
   * @description Extracts task ID from current status object with nested structure
   * @param {Object} currentStatus - The current status object from API response
   * @returns {number|null} - Returns the extracted task ID or null if not found
   * @author Venkata Surya
   * @created 01-12-2025
   */
  extractTaskIdFromCurrentStatus = currentStatus => {
    return (
      currentStatus?.task_group_assignments?.[numbers.ZERO]?.tasks?.[numbers.ZERO]?.task_id ??
      currentStatus?.task_id ??
      null
    );
  };

  /**
   * @confidential
   * @description Fetches project instance by project instance ID and extracts task ID
   * from the nested task_group_assignments structure
   * @param {Object} params - The parameters object
   * @param {Object} params.payload - The payload object containing project instance ID
   * @param {number} params.projectInstanceId - The project instance ID to fetch
   * @param {string} params.correlationId - A unique identifier for tracking the request
   * @returns {Promise<number|null>} - Returns the extracted task ID or null if not found
   * @throws {Error} - Throws an error if API call fails
   * @author Venkata Surya
   * @created 01-12-2025
   */
  fetchTaskIdByProjectInstanceId = async params => {
    const { payload, projectInstanceId, correlationId } = params;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_TASK_ID_BY_PROJECT_INSTANCE_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const {
        data: [projectInstance]
      } = await microServiceAPICall(
        payload,
        null,
        `${fetchProjectInstanceByIdUrl}${projectInstanceId}`,
        GET,
        correlationId
      );

      const taskId = this.extractTaskIdFromCurrentStatus(projectInstance);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return taskId;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * @confidential
   * Function Name: fetchCurrentStatusForWorkflow
   * Classification : Confidential
   * @description Fetches project instance and task ID for a given payload.
   * Retrieves project instances, sets project instance ID in payload,
   * fetches workflow ID, and gets current status with task ID.
   * Optionally fetches dynamic task ID if dynamicTask flag is enabled.
   * Can optionally return currentStatus along with taskId based on includeCurrentStatus flag.
   * @async
   * @function fetchCurrentStatusForWorkflow
   * @author Venkata Surya
   * @created 2025-01-15
   * @param {Object} data - The data object containing correlationId, payload,
   * and prisma instance
   * @param {string} data.correlationId - A unique identifier for tracking
   * the request across systems
   * @param {Object} data.payload - The payload object containing project-related data
   * @param {Object} data.prisma - Prisma ORM instance to interact with the database
   * @param {boolean} [dynamicTask=false] - Flag to determine if dynamic task ID should be fetched
   * @param {boolean} [includeCurrentStatus=false] - Flag to determine if currentStatus
   * should be included in the return value
   * @returns {Promise<Object|string|null>} - A promise that resolves to an object with taskId
   * and optionally currentStatus if includeCurrentStatus is true, or just taskId string if false,
   * or null if not found
   * @throws {Error} - Throws an error if project instance fetch fails or if API calls fail
   */
  fetchCurrentStatusForWorkflow = async (
    data,
    dynamicTask = false,
    includeCurrentStatus = false
  ) => {
    const { correlationId, payload, prisma } = data;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_CURRENT_STATUS_FOR_WORKFLOW,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const instances = await workflowActionRepository.fetchProjectInstanceRepository(
        payload,
        correlationId,
        prisma
      );
      if (instances.length) {
        const { projectInstanceId } = instances[0];
        payload.projectInstanceId = projectInstanceId;
        await this.fetchWorkFlowIdByProjectInstanceId(payload, correlationId, prisma);

        try {
          const {
            data: [currentStatus]
          } = await microServiceAPICall(
            payload,
            null,
            `${fetchCurrentStatusUrl}?project_instance_id=${projectInstanceId}`,
            GET,
            correlationId
          );
          let taskId = null;
          if (currentStatus === null || currentStatus === undefined) {
            // Fetch task ID from project instance when currentStatus is null or undefined
            taskId = await this.fetchTaskIdByProjectInstanceId({
              payload,
              projectInstanceId,
              correlationId
            });
          } else {
            taskId = this.extractTaskIdFromCurrentStatus(currentStatus);
          }
          if (dynamicTask) {
            taskId = await this.fetchTaskId(payload, correlationId);
            payload.taskId = taskId;
          }
          if (includeCurrentStatus) {
            const currentStatusName = currentStatus?.current_status_name;
            return {
              taskId,
              currentStatusName
            };
          }
          return taskId;
        } catch (error) {
          commonLoggerObj.type = ERROR;
          logger.error(createLogMessageObj(commonLoggerObj));
          throw error;
        }
      }
      return null;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * @confidential
   * Function Name: validateFormType
   * Classification : Confidential
   * @description Validates the form type by fetching the form type from the database
   * @param {Object} payload - The payload object containing the project-related data
   * @param {string} correlationId - The correlation ID for logging
   * @param {Object} db - The database object
   * @returns {Promise<number>} - The form type
   * @author Venkata Surya
   * @created 19-12-2025
   */
  async validateFormType(payload, correlationId, db) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: VALIDATE_FORM_TYPE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const formType = await workflowActionRepository.findFormTypeByMenuId(
        correlationId,
        db,
        payload
      );
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return formType;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  }

  validateDocumentGenerationForDeviationNote = async (payload, correlationId, prisma) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: VALIDATE_DOCUMENT_GENERATION_FOR_DEVIATION_NOTE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: SERVICE
      };

      // check if the incoming inspection results id has deviation note
      const deviationNote = await workflowActionRepository.findDeviationNoteExists(
        payload,
        correlationId,
        prisma
      );

      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      return deviationNote;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      logger.error(createLogMessageObj(commonLoggerObj));
      throw error;
    }
  };
  /**
   * Function Name: fetchAllTaskForProjectInstance
   * Classification : Confidential
   * Params: payload, correlationId, db
   * Description: Fetch all task by context type id.
   * Author: Aravind Sekar
   * Created Date: 2024-09-11
   */
  fetchAllTaskForProjectInstance = async (payload, correlationId) => {
    const methodName = FETCH_ALL_TASK;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const { contextId } = payload;
    // Logger start
    const messageObj = { process: CREATE, module: MODULE_NAME, type: SERVICE };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    payload.orgId = payload.orgId || payload.organizationId;
    const allTasks = await microServiceAPICall(
      payload,
      null,
      `${fetchAllTasks}?project_type_id=${contextId}`,
      GET,
      correlationId
    );
    // Logger end
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
    return allTasks?.data;
  };
}

export default new WorkflowActionService();
