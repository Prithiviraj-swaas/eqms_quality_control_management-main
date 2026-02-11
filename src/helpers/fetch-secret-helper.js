import lambdaConfig, { LAMBDA_FUNCTION_NAME } from '../config/lambda-config.js';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import commonConstants from '../constants/common-constants.js';
import setErrorObj from './error-helpers.js';
import { createLogMessageObj } from './loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';

let lambdaPayload;
const {
  INFO: { START, END }
} = loggerMessages;
const {
  HTTP_STATUS: { FORBIDDEN },
  ERROR_MESSAGES: { FORBIDDEN_ACCESS },
  ENCODE_TYPE: { UTF8 },
  COMMON_HELPERS: { FETCH_SECRETS },
  MODULE_TYPE: { HELPERS },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  APPLICATION_NAME: MODULE_NAME
} = commonConstants;
const { LAMBDA_REGION, LAMBDA_ACCESS_KEY, LAMBDA_SECRET_ACCESS, NODE_ENV } = lambdaConfig;

const getCredentialsByLambda = async ({
  resourceType,
  tenantKey,
  service,
  scope,
  requestTemporaryCredentials = false,
  region = LAMBDA_REGION,
  lambdaFnName = LAMBDA_FUNCTION_NAME,
  lambdaAccessKey = LAMBDA_ACCESS_KEY,
  lambdaSecretAccess = LAMBDA_SECRET_ACCESS
}) => {
  /**
   * Function Name: getCredentialsByLambda
   * Params: secretName, region, lambdaFnName, lambdaAccessKey, lambdaSecretAccess
   * Description: This function get secrets using a Lambda function.
   * Author: Aravind Sekar
   * Created_date: 03-09-2025
   * Classification: Confidential
   */
  const commonLoggerObj = {
    methodName: FETCH_SECRETS,
    type: HELPERS
  };
  try {
    // Configure AWS SDK for DEV and QA environments

    const messageObj = {
      process: FETCH,
      module: MODULE_NAME,
      type: HELPERS
    };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    lambdaPayload = {
      region
    };
    if (NODE_ENV === 'LOCAL') {
      lambdaPayload = {
        ...lambdaPayload,
        credentials: {
          accessKeyId: lambdaAccessKey,
          secretAccessKey: lambdaSecretAccess
        }
      };
    }
    const lambda = new LambdaClient(lambdaPayload);
    // Invoke the Lambda function
    const params = {
      FunctionName: lambdaFnName,
      Payload: JSON.stringify({
        resourceType,
        tenantId: tenantKey,
        service,
        scope,
        requestTemporaryCredentials
      })
    };

    const command = new InvokeCommand(params);
    const lambdaResponse = await lambda.send(command);

    // Handle potential missing payload
    if (!lambdaResponse.Payload) {
      throw setErrorObj(FORBIDDEN, FORBIDDEN_ACCESS);
    }

    // Convert the Uint8Array to a string and parse it
    const payloadArray = new Uint8Array(lambdaResponse.Payload);
    const decoder = new TextDecoder(UTF8);
    const decodedString = decoder.decode(payloadArray);
    const parsedResponse = JSON.parse(decodedString);

    // Handle invalid or unexpected response structure
    if (!parsedResponse.body) {
      throw setErrorObj(FORBIDDEN, FORBIDDEN_ACCESS);
    }
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
    return JSON.parse(parsedResponse.body);
  } catch (error) {
    logger.error('Error in getCredentialsByLambda:', error.message);
    commonLoggerObj.message = error?.message || error;
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.error(messageObj);
    throw error;
  }
};

export default getCredentialsByLambda;
