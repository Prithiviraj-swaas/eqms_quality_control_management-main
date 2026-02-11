import { v4 as uuidv4 } from 'uuid';
import { createLogResponseObj } from '../helpers/loggers-helper.js';
import commonConstants from '../constants/common-constants.js';
import dateTimeFormat from '../utils/date-time-format.js';
const {
  MESSAGE_CONFIG: { APP_NAME }
} = commonConstants;
function auditMiddleware(controllerName, actionName, module, process) {
  return (req, res, next) => {
    req.startTime = dateTimeFormat.dateTimeConversion();
    req.uniqueId = uuidv4();
    req.appName = APP_NAME;
    req.module = module;
    req.requestProcess = process;
    req.resObj = createLogResponseObj(req.uniqueId, module, controllerName, actionName);
    next();
  };
}
export default auditMiddleware;
