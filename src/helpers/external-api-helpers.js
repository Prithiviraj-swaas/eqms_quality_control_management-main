import httpRequestHelpers from './http-request-helpers.js';
import commonConstants from '../constants/common-constants.js';
import errorHelper from './error-helpers.js';
import loggerConstants from '../constants/logger-constants.js';
import logger from '../loggers/common-loggers.js';
import { createLogMessageObj } from './loggers-helper.js';
import { loggerMessages } from '../utils/logger-messages.js';
import headerConstants from '../constants/headers-constants.js';
import numbers from '../constants/number-constants.js';
const { FIFTEEN_THOUSAND } = numbers;
const {
  KEY: { CONTENT_TYPE },
  VALUES
} = headerConstants;
const {
  MODULE_NAME,
  MODULE_TYPE: { HELPERS },
  DATATYPES: { NUMBER },
  ERROR_MESSAGES: { INTERNAL_COMMUNICATION_ERROR },
  HTTP_STATUS: { NOT_FOUND, METHOD_NOT_ALLOWED }
} = commonConstants;

const {
  INFO,
  ERROR,
  COMMON_METHODS: { MICRO_SERVICE_API_CALL }
} = loggerConstants;

const {
  INFO: { START, END }
} = loggerMessages;

const microServiceAPICall = async (payload, data, serviceUrl, methodName, correlationId) => {
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: MICRO_SERVICE_API_CALL,
    type: INFO
  };
  try {
    /**
     * Function Name: microServiceAPICall
     * Params: methodName, serviceUrl and data
     * Description: This helper function used to call the microservice url and fetching response.
     * Author: Venkata surya
     * Created: 18-03-2025
      * Classification: Confidential
     */
    const messageObj = {
      process: MICRO_SERVICE_API_CALL,
      module: MODULE_NAME,
      type: HELPERS
    };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    const {
      tenantKey: tenant_key,
      entityId: entity_id,
      organizationId: org_id,
      orgId: organization_id,
      authorization,
      rbacToken: rbac_token,
      roleId: role_id
    } = payload;
    const options = await httpRequestHelpers.createOptionObjects({
      method: methodName,
      url: serviceUrl,
      data: data,
      headers: {
        tenant_key,
        entity_id,
        org_id: org_id ?? organization_id,
        organization_id: organization_id ?? org_id,
        rbac_token,
        role_id,
        Authorization: authorization,
        [CONTENT_TYPE]: VALUES.CONTENT_TYPE,
      },
      timeout: FIFTEEN_THOUSAND
    });
    logger.verbose({
      uniqueId: correlationId,
      methodName: MICRO_SERVICE_API_CALL,
      message: 'Initiating API call to microservice.',
      details: {
        url: serviceUrl,
        method: methodName
      }
    });
    const microServiceResponse = await httpRequestHelpers.callHttpRequest(options);
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
    return microServiceResponse;
  } catch (error) {
    commonLoggerObj.type = ERROR;
    commonLoggerObj.message = error?.response?.data?.message || error?.message;
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.error(messageObj);
    if (typeof error?.code === NUMBER) {
      throw errorHelper.setErrorObj(error.code, error.message, null, error.errors);
    }
    if (error?.response?.status) {
      const responseData = error?.response?.data;
      // Guard: only read fields if responseData is present
      if (responseData) {
        const description = responseData.description || INTERNAL_COMMUNICATION_ERROR;
        throw errorHelper.setErrorObj(
          responseData.code,
          responseData.message,
          null,
          responseData.error,
          description
        );
      }
    }
    throw error;
  }
};

const handleThrowError = error => {
  if (typeof error?.code === NUMBER) {
    throw errorHelper.setErrorObj(error.code, error.message, null, error.errors);
  }
  if (error.response?.status) {
    throw errorHelper.setErrorObj(
      error.response.data.code,
      error.response.data.message,
      null,
      error.response.data.error,
      [NOT_FOUND, METHOD_NOT_ALLOWED].includes(error?.response?.data?.code)
        ? INTERNAL_COMMUNICATION_ERROR
        : null
    );
  }
};

export default microServiceAPICall;
