/**
     * File Name: service-token-helper.js
     *Classification : Confidential
**/
import microServiceAPICall from './external-api-helpers.js';
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import permissionsServiceConstants from '../constants/permissions-service-constants.js';
import endpoints from '../constants/api-path-constants.js';
import { createLogMessageObj } from './loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';
import appConfig from '../config/app-config.js';
import axios from 'axios';
const {
  MODULE_NAME,
  MODULE_TYPE: { HELPERS },
  HTTP_METHODS: { POST },
  TASK_ARN,
  SERVICE_MANAGERS: { ECS }
} = commonConstants;

const {
  SERVICE_NAMES: { FETCH_SERVICE_TOKEN },
  SERVICE_TOKEN: { DEFAULT_USER_ID, REQUEST_TO, REQUEST_FROM, REQUEST_ACTION },
  TASK_METADATA: { ECS_URI_PATH, ARN_SEPARATOR }
} = permissionsServiceConstants;

const { AUTH_SERVICE_TOKEN_PATH } = endpoints;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const { AUTH_SERVICE_URL, NODE_ENV, DEPLOYMENT_PLATFORM } = appConfig;

/**
 * Function Name: fetchServiceToken
 * Params: payload, correlationId
 * Description: This helper function fetches a service token from the authentication service.
 * Author: Aravind Sekar
 * Created Date: 19-07-2025
 */
const fetchServiceToken = async (payload, correlationId) => {
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: FETCH_SERVICE_TOKEN,
    type: INFO,
    moduleName: MODULE_NAME
  };

  try {
    const messageObj = {
      process: FETCH_SERVICE_TOKEN,
      module: MODULE_NAME,
      type: HELPERS
    };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);

    // Prepare API URL
    const apiUrl = `${AUTH_SERVICE_URL}${AUTH_SERVICE_TOKEN_PATH}`;

    // Prepare request body
    const requestBody = {
      user_id: payload?.userId || payload?.userClaims?.user_id || DEFAULT_USER_ID ,
      task_id: await getFargateTaskId(),
      request_to: REQUEST_TO,
      request_from: REQUEST_FROM,
      request_action: REQUEST_ACTION
    };

    // Make the API call using microServiceAPICall
    const apiResponse = await microServiceAPICall(
      payload,
      requestBody,
      apiUrl,
      POST,
      correlationId
    );

    // End logging
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);

    return apiResponse.data;
  } catch (error) {
    commonLoggerObj.type = ERROR;
    commonLoggerObj.message = error.response?.data?.message || error.message;
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.error(messageObj);
    throw error;
  }
};

const getFargateTaskId = async () => {
  if (NODE_ENV === 'LOCAL' || DEPLOYMENT_PLATFORM !== ECS) {
    // Load mock metadata from file
    return TASK_ARN.split(ARN_SEPARATOR).pop();
  }
  //ECS mode
  try {
    const metadataUrl = `${process.env.ECS_CONTAINER_METADATA_URI_V4}${ECS_URI_PATH}`;
    const taskMetadata = await axios.get(metadataUrl);
    const arn = taskMetadata.data.TaskARN;
    const taskId = arn.split(ARN_SEPARATOR).pop();
    return taskId;
  } catch (error) {
    const err = error;
    throw err;
  }
};
export default fetchServiceToken;

