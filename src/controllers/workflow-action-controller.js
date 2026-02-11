import commonConstants from '../constants/common-constants.js';
import apiResponse from '../utils/api-response.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import workflowActionConstants from '../constants/workflow-action-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { WorkflowActionRequestDTO } from '../DTOs/workflow-action-dto.js';
import workflowActionService from '../services/workflow-action-service.js';

const {
  HTTP_STATUS: { OK },
  MODULE_TYPE: { CONTROLLER },
  RESPONSE_STATUS: { SUCCESS }
} = commonConstants;
const { INFO } = loggerConstants;
const { START, END } = loggerMessages.INFO;
const {
  MODULE_NAME,
  CONTROLLER_NAMES: { CREATE_INSTANCE, UPDATE_HR_TRANSITION, GENERATE_DOCUMENT },
  PROCESS: { CREATE, UPDATE }
} = workflowActionConstants;

class WorkflowActionController {
  /**
   * Function Name: createInstance
   * Classification : Confidential
   * Params: req, res, next
   * Description: This method handles the HTTP POST request to create an instance and fetch task_group_names for a given form_id.
   * Author: Aravind Sekar
   * Created Date: 2024-06-07
   */
  createInstance = async (req, res, next) => {
    // Use DTO to structure input

    const uniqueId = req.uniqueId;
    const methodName = CREATE_INSTANCE;
    const commonLoggerObj = {
      uniqueId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      // Logger start
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      // Call service
      const requestObj = WorkflowActionRequestDTO.getCreateInstanceRequestDTO({
        ...req.headers,
        ...req.body
      });
      const db = req.dbConnection;
      const task_group_names = await workflowActionService.createInstanceService(
        requestObj,
        uniqueId,
        db
      );
      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, task_group_names);
      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return res.status(OK).json(response);
    } catch (error) {
      next(error);
      return null;
    }
  };
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to async
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  updateWorkflowStatus = async (req, res, next) =>{
    try {
      const correlationId = req.uniqueId;
      const prisma = req.dbConnection;
      //--------------//
      //logger init
      const commonInfoObj = {
        uniqueId: correlationId,
        methodName: UPDATE_HR_TRANSITION,
        type: INFO,
        moduleName: MODULE_NAME
      };
      // logger start
      commonInfoObj.message = START({
        process: UPDATE,
        moduleName: MODULE_NAME,
        type: CONTROLLER
      });
      const startLog = createLogMessageObj(commonInfoObj);
      logger.info(startLog);
      //--------------//
      const { user_id } = req.userClaims;
      const payload = WorkflowActionRequestDTO.createWorkflowActionRequestDTO({
        user_id,
        ...req.headers,
        ...req.body,
        ...req.userClaims
      });
      await workflowActionService.modifyWorkflowAction(payload, correlationId, prisma);
      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage);
      //--------------//
      //logger end
      commonInfoObj.message = END({
        process: UPDATE,
        moduleName: MODULE_NAME,
        type: CONTROLLER
      });
      const endLog = createLogMessageObj(commonInfoObj);
      logger.info(endLog);
      //--------------//
      res.status(OK).json(response);
    } catch (error) {
      const err = error;
      next(err);
    }
  };

  /**
   * Function Name: generateDocument
   * Classification : Confidential
   * Params: req, res, next
   * Description: This method handles the HTTP POST request to initiate document generation for all templates associated with a form.
   * Author: Aravind Sekar
   * Created Date: 04-08-2025
   */
  generateDocument = async (req, res, next) => {
    const uniqueId = req.uniqueId;
    const methodName = GENERATE_DOCUMENT;
    const commonLoggerObj = {
      uniqueId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      // Logger start
      const messageObj = {
        process: CREATE,
        module: MODULE_NAME,
        type: CONTROLLER
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Call service
      const requestObj = WorkflowActionRequestDTO.getGenerateDocumentRequestDTO({
        ...req.headers,
        ...req.body
      });
      const prisma = req.dbConnection;
      const generatedDocuments = await workflowActionService.initiateDocumentGeneration(
        requestObj,
        uniqueId,
        prisma
      );
      const successMessage = apiResponse.createMessageString(req, SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, generatedDocuments);
      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return res.status(OK).json(response);
    } catch (error) {
      next(error);
      return null;
    }
  };
}

export default new WorkflowActionController();
