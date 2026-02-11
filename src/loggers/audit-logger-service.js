import auditLogger from '../loggers/audit-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
import dateTimeConversion from '../utils/date-time-format.js';
import { DateTime } from 'luxon';
const { MILLI_SECONDS } = loggerConstants;
const utcDate = dateTimeConversion.dateTimeConversion();
const createAuditLoggerService = (req, applicationName, resObj, response, api_finish_time) => {
  /**
   * Function Name: createAuditLoggerService
   * Params: req, response
   * Description: Created the common logging objects that encapsulate essential information
   *               and messages.
   *               These objects are then passed to the logger for consistent
   *               and structured logging.
   * Author: Esakkiraja
   * Created_date: 20-09-2024
    * Classification: Confidential
   */
  const loggerDetails = {
    Correlation_ID: resObj?.uniqueId,
    User_ID: req.userId,
    Application_Name: applicationName,
    Module_Name: resObj?.moduleName,
    Method_Name: resObj?.methodName,
    User_Action: resObj?.userAction,
    HTTP_Method: req.method,
    URL_Path: req.baseUrl + req.path,
    Operation_Data: {},
    Operation_Response: response,
    Operation_Result: response.status,
    IP_Address: req?.ip,
    User_Agent: req.headers[loggerConstants.USER_AGENTS],
    Timestamp: utcDate,
    Extra_Info: {
      Api_Start_Time: req?.startTime,
      Api_Finish_Time: api_finish_time ?? 'pending',
      Api_Execution_Time:
        api_finish_time && req?.startTime
          ? calculateExecutionTime(req?.startTime, api_finish_time)
          : null
    }
  };
  auditLogger.audit(loggerDetails);
};
const calculateExecutionTime = (startTime, finishTime) => {
  const startDateTime = DateTime.fromFormat(startTime, 'yyyy-MM-dd HH:mm:ss', { zone: 'utc' });
  const finishDateTime = DateTime.fromFormat(finishTime, 'yyyy-MM-dd HH:mm:ss', { zone: 'utc' });

  return finishDateTime.diff(startDateTime, MILLI_SECONDS).milliseconds;
};
export default createAuditLoggerService;



