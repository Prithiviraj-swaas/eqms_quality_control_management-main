/* Classification : CONFIDENTIAL */
import { createLogger, transports, format } from 'winston';
import appConfig from '../config/app-config.js';
import loggerConstants from '../constants/logger-constants.js';
import {
  initializeCloudWatchClient,
  createCloudWatchTransport
} from '../helpers/cloud-watch-helpers.js';
import dateTimeConversion from '../utils/date-time-format.js';
import commonConstants from '../constants/common-constants.js';

const {
  CLOUD_WATCH_CONSTANTS: { ERROR_LOG, LOG_STREAM_KEY }
} = loggerConstants;
const {
  ENVIRONMENT: { LOCAL }
} = commonConstants;

// Use NODE_ENV to determine if we should use local file logging or CloudWatch
const isLocalEnvironment = appConfig.NODE_ENV === LOCAL;
const environment = appConfig.NODE_ENV.toLowerCase();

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

const logLevel = appConfig.LOG_LEVEL || loggerConstants.ERROR;

// Error-only logger - always logs to error.log
const errorLogger = createLogger({
  format: customFormat,
  level: logLevel,
  transports: [
    new transports.Console(),
    isLocalEnvironment
      ? new transports.File({
        filename: loggerConstants.CLOUD_WATCH_CONSTANTS.ERROR_LOG.PATH
      })
      : createCloudWatchTransport(
        cloudWatchClient,
        `${ERROR_LOG.PREFIX}${environment}${ERROR_LOG.SUFFIX}`,
        LOG_STREAM_KEY,
        appConfig,
        loggerConstants,
        logLevel
      )
  ]
});

// Operations logger - logs to operations.log based on LOG_LEVEL
const operationsLogger = createLogger({
  format: customFormat,
  level: logLevel,
  transports: [
    new transports.Console(),
    isLocalEnvironment
      ? new transports.File({
        filename: loggerConstants.CLOUD_WATCH_CONSTANTS.OPERATION_LOG.PATH
      })
      : createCloudWatchTransport(
        cloudWatchClient,
        `${loggerConstants.CLOUD_WATCH_CONSTANTS.OPERATION_LOG.PREFIX}${environment}${
          loggerConstants.CLOUD_WATCH_CONSTANTS.OPERATION_LOG.SUFFIX
        }`,
        loggerConstants.CLOUD_WATCH_CONSTANTS.LOG_STREAM_KEY,
        appConfig,
        loggerConstants,
        logLevel
      )
  ]
});

const logger = {
  info: params => {
    // INFO logs go to operations.log only if LOG_LEVEL is INFO or VERBOSE
    if (logLevel === loggerConstants.INFO || logLevel === loggerConstants.VERBOSE) {
      return operationsLogger.info({ level: 'info', message: params });
    }
    return null;
  },
  error: params => {
    // ERROR logs always go to error.log
    errorLogger.error({ level: 'error', message: params });

    // ERROR logs also go to operations.log if LOG_LEVEL is INFO or VERBOSE
    if (logLevel === loggerConstants.INFO || logLevel === loggerConstants.VERBOSE) {
      return operationsLogger.error({ level: 'error', message: params });
    }
    return null;
  },
  verbose: params => {
    // VERBOSE logs go to operations.log only if LOG_LEVEL is VERBOSE
    if (logLevel === loggerConstants.VERBOSE) {
      return operationsLogger.verbose({ level: 'verbose', message: params });
    }
    return null;
  }
};

export default logger;
