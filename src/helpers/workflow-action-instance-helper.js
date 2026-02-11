/**
 * @confidential
 * Classification : Confidential
 * File Description: workflow-action-instance-helper - Helper for creating workflow action instances
 * @author Venkata Surya
 * @created 15-10-2025
 */

import workflowActionService from '../services/workflow-action-service.js';
import workflowActionConstants from '../constants/workflow-action-constants.js';
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from './loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { getMenuPermissionsStrict } from './permissions-helper.js';
import numbers from '../constants/number-constants.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: {
    CREATE_WORKFLOW_INSTANCE_FOR_CONTEXT,
    FETCH_PERMISSION_FOR_MENU
  },
  LOGGER_MESSAGES: {
    CREATING_WORKFLOW_INSTANCE_WITH_FORM_OWNER,
    CREATING_WORKFLOW_INSTANCE_SERVICE,
    UPDATING_WORKFLOW_STATUS_TO_IN_PROGRESS,
    WORKFLOW_INSTANCE_CREATION_COMPLETED,
    CONTEXT_TYPE_IS_NULL_OR_UNDEFINED,
    CONTEXT_ID_IS_NULL_OR_UNDEFINED,
    MENU_SLUG_IS_NULL_OR_UNDEFINED,
    PARAMETER_VALIDATION_FAILED
  },
  PROCESS: { CREATE }
} = workflowActionConstants;

const {
  MODULE_TYPE: { SERVICE },
  ACTION: { SAVE, CANCEL, VIEW }
} = commonConstants;

const { INFO, ERROR, VERBOSE } = loggerConstants;
const { START } = loggerMessages.INFO;

/**
 * @confidential
 * @description Creates a workflow action instance with form owner, instance service,
 * and updates status to in-progress
 * @param {Object} params - The parameters object
 * @param {Object} params.payload - The payload object containing workflow and context information
 * @param {number} params.menuId - The menu ID for the workflow instance
 * @param {string} params.contextType - The context type (e.g., 'risk_control_measure')
 * @param {number} params.contextId - The context ID (e.g., projectId)
 * @param {number} params.uniqueId - The unique identifier for the workflow instance
 * @param {string} params.menuSlug - The menu slug constant (e.g., 'assessment-matrix')
 * @param {string} params.correlationId - A unique identifier for tracking the request
 * @param {Object} params.db - Prisma ORM instance to interact with the database
 * @returns {Promise<null>} - Returns null on successful completion
 * @throws {Error} - Throws an error if workflow instance creation fails,
 * instance service creation fails, or status update fails
 * @author Venkata Surya
 * @created 15-10-2025
 */
const createWorkflowInstanceForContext = async params => {
  const {
    payload,
    menuId,
    contextType,
    contextId,
    uniqueId,
    menuSlug,
    correlationId,
    db,
    screenName,
    createDynamicTask,
    reuseExistingInstance
  } = params;

  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: CREATE_WORKFLOW_INSTANCE_FOR_CONTEXT,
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

    // Prepare payload with workflow instance data
    payload.menuId = menuId;
    payload.contextType = contextType;
    payload.contextId = contextId;
    payload.uniqueId = uniqueId;
    payload.screenName = screenName;

    // Single workflow instance creation with all necessary data
    commonLoggerObj.message = CREATING_WORKFLOW_INSTANCE_WITH_FORM_OWNER;
    const formOwnerLog = createLogMessageObj(commonLoggerObj);
    logger.info(formOwnerLog);
    const formType = await workflowActionService.validateFormType(payload, correlationId, db);
    if (formType !== numbers.ONE) {
      return;
    }
    await workflowActionService.createInstanceWithFormOwner(
      {
        ...payload,
        tenantKey: payload.tenantKey,
        organizationId: payload.orgId || payload.organizationId,
        userId: payload.createdBy || payload.userId
      },
      correlationId,
      db,
      menuSlug
    );

    // Create workflow instance service
    commonLoggerObj.message = CREATING_WORKFLOW_INSTANCE_SERVICE;
    const instanceServiceLog = createLogMessageObj(commonLoggerObj);
    logger.info(instanceServiceLog);

    await workflowActionService.createInstanceService(
      payload,
      correlationId,
      db,
      createDynamicTask ?? true,
      { reuseExistingInstance: reuseExistingInstance ?? true }
    );

    // Update status to in-progress
    commonLoggerObj.message = UPDATING_WORKFLOW_STATUS_TO_IN_PROGRESS;
    const statusUpdateLog = createLogMessageObj(commonLoggerObj);
    logger.info(statusUpdateLog);
    payload.checkUserPermissionFlag = false;
    await workflowActionService.updateToInProgressStatus(payload, correlationId, db);

    // Logger end
    commonLoggerObj.message = WORKFLOW_INSTANCE_CREATION_COMPLETED;
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
  } catch (error) {
    // Logger error
    commonLoggerObj.type = ERROR;
    const errLog = createLogMessageObj(commonLoggerObj);
    logger.error(errLog);
    throw error;
  }
};

/**
 * @confidential
 * @description Reusable helper to get menu permissions, set payload properties dynamically,
 * and fetch action control permissions for a menu
 * @param {Object} params - The parameters object
 * @param {Object} params.payload - The payload object that will be modified
 * @param {string} params.correlationId - A unique identifier for tracking the request
 * @param {string} params.menuSlug - The menu slug (dynamic, e.g., 'risk_analysis_control')
 * @param {string} params.contextType - The context type (dynamic, e.g., 'risk_control_measure')
 * @param {number} params.contextId - The context ID (dynamic, e.g., projectId)
 * @param {Object} params.payloadMappings - Optional object to map payload properties dynamically
 *   Supports two patterns:
 *   1. Property-to-property: { responseRcmId: 'rcmId' } sets payload.responseRcmId = payload.rcmId
 *   2. Direct value: { UniqueId: value } sets payload.UniqueId = value
 *   If value is a string and exists as a key in payload, it's treated as a property mapping,
 *   otherwise the value is assigned directly
 * @param {Object} params.db - Prisma ORM instance to interact with the database
 *   (can also be passed as 'prisma')
 * @param {boolean} params.dynamicTask - Optional flag for fetchPermissionsForMenu (default: true)
 * @returns {Promise<Object>} - Returns the actionControl object with permissions
 * @throws {Error} - Throws an error if menu permissions fetch fails or action control fetch fails
 * @author Venkata Surya
 * @created 15-10-2025
 */
const setupMenuPermissionsAndActionControl = async params => {
  const {
    payload,
    correlationId,
    menuSlug,
    contextType,
    contextId,
    payloadMappings = {},
    db,
    prisma,
    dynamicTask = true
  } = params;

  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: FETCH_PERMISSION_FOR_MENU,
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

    // Get menu permissions
    const menuId = await getMenuPermissionsStrict(correlationId, menuSlug);

    // Set payload properties
    payload.menuId = menuId;
    payload.contextType = contextType;
    payload.contextId = contextId;

    // Validate required parameters before processing action control
    const validationResult = validateRequiredParameters(
      { contextType, contextId, menuSlug },
      correlationId
    );
    // Apply dynamic payload mappings
    for (const [targetKey, sourceValue] of Object.entries(payloadMappings)) {
      // Check if sourceValue is a string and exists as a key in payload (property mapping)
      if (typeof sourceValue === 'string' && sourceValue in payload) {
        // Property-to-property mapping: payload.targetKey = payload.sourceValue
        if (payload[sourceValue] !== undefined) {
          payload[targetKey] = payload[sourceValue];
        }
      } else {
        // Direct value assignment: payload.targetKey = sourceValue
        payload[targetKey] = sourceValue;
      }
    }

    // Fetch action control permissions
    const actionControl = await workflowActionService.fetchPermissionsForMenu(
      { payload, correlationId, prisma: prisma || db },
      menuId,
      dynamicTask
    );

    // Set default action_control if not present
    if (!actionControl?.action_control) {
      actionControl.action_control = {
        permissions: [
          { action: SAVE },
          { action: CANCEL },
          { action: VIEW }
        ]
      };
    }
    if (!validationResult) {
      actionControl.action_control = {
        permissions: [
          { action: SAVE },
          { action: CANCEL },
          { action: VIEW }
        ]
      };
    }

    // Logger end
    commonLoggerObj.message = 'Menu permissions and action control setup completed';
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);

    return actionControl;
  } catch (error) {
    // Logger error
    commonLoggerObj.type = ERROR;
    const errLog = createLogMessageObj(commonLoggerObj);
    logger.error(errLog);
    throw error;
  }
};

/**
 * @confidential
 * @description Validates required parameters (contextType, contextId, menuSlug)
 * before processing action control
 * @param {Object} params - The parameters object
 * @param {string} params.contextType - The context type parameter to validate
 * @param {number} params.contextId - The context ID parameter to validate
 * @param {string} params.menuSlug - The menu slug parameter to validate
 * @param {string} correlationId - A unique identifier for tracking the request
 * @returns {boolean} - Returns true if all parameters are valid, false otherwise
 * @author Venkata Surya
 * @created 01-12-2025
 */
const validateRequiredParameters = (params, correlationId) => {
  const { contextType, contextId, menuSlug } = params;
  const validationErrors = [];

  if (contextType === null || contextType === undefined) {
    validationErrors.push(CONTEXT_TYPE_IS_NULL_OR_UNDEFINED);
  }
  if (contextId === null || contextId === undefined) {
    validationErrors.push(CONTEXT_ID_IS_NULL_OR_UNDEFINED);
  }
  if (menuSlug === null || menuSlug === undefined) {
    validationErrors.push(MENU_SLUG_IS_NULL_OR_UNDEFINED);
  }

  if (validationErrors.length > 0) {
    const errorMessage = `${PARAMETER_VALIDATION_FAILED} ${validationErrors.join(', ')}`;
    logVerbose(
      { uniqueId: correlationId, moduleName: MODULE_NAME },
      errorMessage
    );
    return false;
  }

  return true;
};

const logVerbose = (context, message) => {
  logger.verbose(createLogMessageObj({ ...context, type: VERBOSE, message }));
};

export { createWorkflowInstanceForContext, setupMenuPermissionsAndActionControl };
