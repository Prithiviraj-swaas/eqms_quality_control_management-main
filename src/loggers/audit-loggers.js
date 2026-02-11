/* Classification : CONFIDENTIAL */
import { createLogger, transports, format } from 'winston';
import loggerConstants from '../constants/logger-constants.js';
import appConfig from '../config/app-config.js';
import dateTimeConversion from '../utils/date-time-format.js';
import {
  initializeCloudWatchClient,
  createCloudWatchTransport
} from '../helpers/cloud-watch-helpers.js';
import commonConstants from '../constants/common-constants.js';

const {
  ENVIRONMENT: { LOCAL }
} = commonConstants;
// Use NODE_ENV to determine if we should use local file logging or CloudWatch
const isLocalEnvironment = appConfig.NODE_ENV === LOCAL;
const environment = appConfig.NODE_ENV.toLowerCase();
const {
  CLOUD_WATCH_CONSTANTS: { LOG_STREAM_KEY, AUDIT_LOG }
} = loggerConstants;

// Only initialize CloudWatch client if not in LOCAL environment
const { cloudWatchClient } = isLocalEnvironment
  ? { cloudWatchClient: null }
  : await initializeCloudWatchClient(appConfig);

const customFormat = format.combine(
  format.printf(info => {
    const dateTime = dateTimeConversion.dateTimeConversion();
    const traceJsonData = JSON.stringify(info);
    return `[${dateTime}] [${info.level.toUpperCase()}] - ${traceJsonData}`;
  })
);

const auditLogger = createLogger({
  format: customFormat,
  level: loggerConstants.AUDIT,
  levels: loggerConstants.CUSTOM_LEVELS,
  transports: [
    new transports.Console(),
    isLocalEnvironment
      ? new transports.File({ filename: AUDIT_LOG.PATH })
      : createCloudWatchTransport(
        cloudWatchClient,
        `${loggerConstants.CLOUD_WATCH_CONSTANTS.AUDIT_LOG.PREFIX}${environment}${
          loggerConstants.CLOUD_WATCH_CONSTANTS.AUDIT_LOG.SUFFIX
        }`,
        LOG_STREAM_KEY,
        appConfig,
        loggerConstants,
        loggerConstants.AUDIT
      )
  ]
});

export default {
  audit: params => {
    return auditLogger.log({ level: 'audit', message: params });
  }
};
