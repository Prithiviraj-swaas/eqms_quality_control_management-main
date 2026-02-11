/* Classification : CONFIDENTIAL */

import commonConstants from '../constants/common-constants.js';
import dateTimeConversion from '../utils/date-time-format.js';
const { APPLICATION_NAME } = commonConstants;

const utcDate = dateTimeConversion.dateTimeConversion();

export const createCommonLoggerObj = (
  uniqueId,
  methodName,
  moduleName,
  type
) => ({
  uniqueId,
  methodName,
  moduleName,
  type
});

export const createLogResponseObj = (
  uniqueId,
  moduleName,
  methodName,
  userAction
) => {
  /**
   * Function Name: createLogResponseObj
   * Params: uniqueId, moduleName, methodName, userAction
   * Description: This function creates a log response object.
   * Author: Aravind Sekar
   * Created_date: 03-09-2025
   */
  const requestObj = {
    uniqueId,
    moduleName,
    methodName,
    userAction
  };
  return requestObj;
};

export const createLogMessageObj = (messageObj) => {
  /**
   * Function Name: createLogMessageObj
   * Params: messageObj
   * Description: This function creates a log message object.
   * Author: Aravind Sekar
   * Created_date: 03-09-2025
   */
  const requestObj = {
    Correlation_ID: messageObj?.uniqueId,
    Application_Name: APPLICATION_NAME,
    Module_Name: messageObj?.moduleName,
    Method_Name: messageObj?.methodName,
    Type: messageObj?.type,
    Message: messageObj?.message,
    Operation_Context: messageObj?.operationContext,
    Timestamp: utcDate,
    Extra_Info: messageObj?.extraInfo
  };
  return requestObj;
};
