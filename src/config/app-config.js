import dotenv from 'dotenv';
dotenv.config();

const appConfig = {
  PORT: process.env.PORT,
  AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL,
  LOG_LEVEL: process.env.LOG_LEVEL,
  CLOUD_WATCH_REGION: process.env.CLOUD_WATCH_REGION,
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  NODE_ENV: process.env.NODE_ENV,
  ORG_SERVICE_URL: process.env.ORG_SERVICE_URL,
  NOTIFICATION_SERVICE_URL: process.env.NOTIFICATION_SERVICE_URL,
  DEPLOYMENT_PLATFORM: process.env.DEPLOYMENT_PLATFORM,
  DMS_SERVICE_URL: process.env.DMS_SERVICE_URL,
  MAGICSAVE_SERVICE_URL: process.env.MAGICSAVE_SERVICE_URL,
  VENDOR_PURCHASE_SERVICE_URL: process.env.VENDOR_PURCHASE_SERVICE_URL,
  PMS_SERVICE_URL: process.env.PMS_SERVICE_URL
};

export default appConfig;
