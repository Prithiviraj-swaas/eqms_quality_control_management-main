import commonConstants from '../constants/common-constants.js';
import createAuditLoggerService from '../loggers/audit-logger-service.js';
import logger from '../loggers/common-loggers.js';
import dateTimeFormat from '../utils/date-time-format.js';
const postResponseLogMiddleware = async (req, res, next) => {
  try {
    /**
     * Function Name: postResponseLogMiddleware
     * Params: req, res, next
     * Description: This function logs the response of the API call.
     * Author: Esakkiraja
     * Updated on: 30-10-2024
     * Updated by: Esakkiraja
     * Created: 20-09-2024
      * Classification: Confidential
     */

    const originalSend = res.send;
    let responseBody;

    res.send = function (body) {
      responseBody = body;
      return originalSend.apply(res, arguments);
    };

    res.on('finish', async () => {
      const parsingResponse = responseBody ? JSON.parse(responseBody) : {};
      const { data, ...responseJson } = parsingResponse;
      createAuditLoggerService(
        req,
        commonConstants.APPLICATION_NAME,
        req.resObj,
        responseJson,
        dateTimeFormat.dateTimeConversion()
      );
    });
    next();
  } catch (error) {
    logger.error(`Caught Error on postResponseLogMiddleware :: ${error}`);
    throw error;
  }
};
export default postResponseLogMiddleware;
