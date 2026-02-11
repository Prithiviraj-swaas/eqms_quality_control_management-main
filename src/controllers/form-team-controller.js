import formTeamService from '../services/form-team-service.js';
import { FormTeamRequestDTO, FormTeamDeleteRequestDTO } from '../DTOs/form-team-dto.js';
import formTeamConstants from '../constants/form-team-constants.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
/**
 *Classification : Confidential
 **/

const {
  MODULE_NAME,
  RESPONSE_MESSAGES,
  CONTROLLER_NAME: {
    FETCH_ALL_FORM_TEAM_CONTROLLER,
    FETCH_FORM_TEAM_BY_ID_CONTROLLER,
    UPSERT_FORM_TEAM_CONTROLLER,
    DELETE_FORM_TEAM_CONTROLLER
  },
  AUDIT: {
    ACTION: {
      FETCH_ALL_FORM_TEAM,
      FETCH_FORM_TEAM_BY_ID,
      UPSERT_FORM_TEAM
    }
  },
} = formTeamConstants;
const {
  INFO: { START, END }
} = loggerMessages;
const { INFO, ERROR } = loggerConstants;
const {
  HTTP_STATUS: { OK },
  MODULE_TYPE: { CONTROLLER },
  SUB_MODULE: {
    COMMON_PROCESS: { UPDATE }
  }
} = commonConstants;

class FormTeamController {
  /**
     * Function Name: fetchAllFormTeams
     * Params: req, res, next
     * Description: This method handles the HTTP request to fetch all form team records.
     * Author: Harsithiga B
     * Created Date: 11-11-2025
     */
  async fetchAllFormTeams(req, res, next) {
    const commonLoggerObj = {
      uniqueId: req.uniqueId,
      methodName: FETCH_ALL_FORM_TEAM_CONTROLLER,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = {
      process: FETCH_ALL_FORM_TEAM,
      module: MODULE_NAME,
      type: CONTROLLER,
    };
    try {
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, query } = req;

      const requestObj = FormTeamRequestDTO.fetchAllRequest({
        ...headers,
        ...query,
      });

      const formTeamResponse = await formTeamService.fetchAllFormTeamsService(
        requestObj,
        uniqueId,
        dbConnection,
        MODULE_NAME
      );

      const successMessage = apiResponse.createMessageString(req, RESPONSE_MESSAGES.FETCH_ALL_SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, formTeamResponse);

      //logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      next(error);
    }
  }

  /**
     * Function Name: fetchFormTeamById
     * Params: req, res, next
     * Description: This method handles the HTTP request to fetch a form team record by ID.
     * Author: Harsithiga B
     * Created Date: 13-11-2025
     */
  async fetchFormTeamById(req, res, next) {
    const { uniqueId, dbConnection } = req;
    const commonLoggerObj = {
      uniqueId,
      methodName: FETCH_FORM_TEAM_BY_ID_CONTROLLER,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = {
      process: FETCH_FORM_TEAM_BY_ID,
      module: MODULE_NAME,
      type: CONTROLLER
    };
    try {
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const payload = FormTeamRequestDTO.fetchByIdRequest({
        headers: req.headers,
        params: req.params,
        userId: req.userClaims?.user_id
      });

      const responseData = await formTeamService.fetchFormTeamByIdService(
        payload,
        uniqueId,
        dbConnection,
        MODULE_NAME
      );
      const successMessage = apiResponse.createMessageString(req, RESPONSE_MESSAGES.FETCH_BY_ID_SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage, responseData);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      next(error);
    }
  }

  /**
     * Function Name: upsertFormTeam
     * Params: req, res, next
     * Description: This method handles the HTTP request to upsert form team
     * Author: Harsithiga B
     * Created Date: 2025-11-12
     */
  async upsertFormTeam(req, res, next) {
    const upsertLoggerObj = {
      uniqueId: req.uniqueId,
      methodName: UPSERT_FORM_TEAM_CONTROLLER,
      type: INFO,
      moduleName: MODULE_NAME
    };

    const upsertMessageObj = {
      process: UPSERT_FORM_TEAM,
      module: MODULE_NAME,
      type: CONTROLLER
    };
    try {
      upsertLoggerObj.message = START(upsertMessageObj);
      const upsertStartLog = createLogMessageObj(upsertLoggerObj);
      logger.info(upsertStartLog);

      const { uniqueId, dbConnection, headers, body, userClaims } = req;

      const requestObj = FormTeamRequestDTO.upsertRequest({
        headers,
        body,
        userId: userClaims?.user_id
      });

      await formTeamService.upsertFormTeamService(
        requestObj,
        MODULE_NAME,
        uniqueId,
        dbConnection
      );

      const upsertSuccessMessage = apiResponse.createMessageString(req, RESPONSE_MESSAGES.UPSERT_SUCCESS);
      const response = apiResponse.successResponse(OK, upsertSuccessMessage);

      //logger end
      upsertLoggerObj.message = END(upsertMessageObj);
      const upsertEndLog = createLogMessageObj(upsertLoggerObj);
      logger.info(upsertEndLog);

      res.status(OK).json(response);
    } catch (error) {
      upsertLoggerObj.type = ERROR;
      upsertLoggerObj.message = error.message;
      const errLog = createLogMessageObj(upsertLoggerObj);
      logger.error(errLog);
      next(error);
    }
  }

  /**
     * Function Name: deleteFormTeam
     * Params: req, res, next
     * Description: Delete form team record by ID (soft delete - updates status to inactive)
     * param {number} team_id - Form team ID (path parameter)
     * author Harsithiga
     * created 11-11-2025
     * Classification: Confidential
     */
  async deleteFormTeam(req, res, next) {
    const commonLoggerObj = {
      uniqueId: req.uniqueId,
      methodName: DELETE_FORM_TEAM_CONTROLLER,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const messageObj = {
      process: UPDATE,
      module: MODULE_NAME,
      type: CONTROLLER
    };
    try {
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { uniqueId, dbConnection, headers, params } = req;

      const requestObj = FormTeamDeleteRequestDTO.getDeleteFormTeamRequestDTO({
        ...headers,
        ...params,
        user_id: req.userClaims?.user_id
      });

      await formTeamService.deleteFormTeamService(
        requestObj,
        uniqueId,
        dbConnection,
        MODULE_NAME
      );

      const successMessage = apiResponse.createMessageString(req, RESPONSE_MESSAGES.DELETE_SUCCESS);
      const response = apiResponse.successResponse(OK, successMessage);
      //logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      res.status(OK).json(response);
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      next(error);
    }
  }
}

export default new FormTeamController();

