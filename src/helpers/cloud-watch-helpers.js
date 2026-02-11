import { CloudWatchLogsClient } from '@aws-sdk/client-cloudwatch-logs';
import dateTimeConversion from '../utils/date-time-format.js';
import commonConstants from '../constants/common-constants.js';
import CloudWatchTransportV3 from '../loggers/cloudwatch-transport.js';

const {
  ON,
  ENVIRONMENT: { LOCAL }
} = commonConstants;

export async function initializeCloudWatchClient(appConfig) {
  // Don't initialize CloudWatch client if in LOCAL environment
  if (appConfig.NODE_ENV === LOCAL) {
    return { cloudWatchClient: null };
  }

  const cloudWatchClient = new CloudWatchLogsClient({
    region: appConfig.CLOUD_WATCH_REGION
  });

  return { cloudWatchClient };
}

export function createCloudWatchTransport(
  cloudWatchClient,
  LOG_GROUP,
  LOG_STREAM_KEY,
  appConfig,
  loggerConstants,
  logLevel
) {
  // Return null transport if CloudWatch client is not available (LOCAL environment)
  if (!cloudWatchClient) {
    throw new Error('CloudWatch client is not available in LOCAL environment');
  }

  const date = dateTimeConversion.dateTimeConversion();
  return new CloudWatchTransportV3({
    cloudWatchClient: cloudWatchClient,
    logGroupName: LOG_GROUP,
    logStreamName: `${date.replace(/[:\s]/g, '-')}-${LOG_GROUP}-${LOG_STREAM_KEY}`,
    level: logLevel || loggerConstants.INFO
  });
}
