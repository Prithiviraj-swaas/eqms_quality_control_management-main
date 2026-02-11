import { PrismaClient } from '../prisma/generated/governance/index.js';
import commonConstants from '../constants/common-constants.js';
import { fetchSecrets } from '../helpers/fetch-secret-helper.js';
import appConfig from './app-config.js';
import logger from '../loggers/common-loggers.js';
const {
  SUCCESS_MESSAGES: { DATABASE_CONNECTION_SUCCESS_DEV },
  ERROR_MESSAGES: { DATABASE_CONNECTION_ERROR },
  LAMBDA_CONFIG: { SYSTEM, GOVERNANCE_DB_KEY,GOVERNANCE_DB_KEY_LOCAL },
  CACHE: { CACHE_PREFIX },
  DB_CONFIG: { PRISMA_URL_PROTOCOL_DELIMITER, AT_SYMBOL, COLON, FORWARD_SLASH, STATEMENT_TIMEOUT }
} = commonConstants;

function getDbUrl(dbCredentials) {
  const { DIALECT, USER_NAME, PASSWORD, HOST, PORT, DB_NAME, TIME_OUT } = dbCredentials;
  return `${DIALECT}${PRISMA_URL_PROTOCOL_DELIMITER}${USER_NAME}${COLON}${PASSWORD}${AT_SYMBOL}` +
         `${HOST}${COLON}${PORT}${FORWARD_SLASH}${DB_NAME}${STATEMENT_TIMEOUT}${TIME_OUT}`;
}

const governancePrismaClient = {};

const createGovernancePrismaClient = async () => {
  const dbConnect = appConfig.NODE_ENV === 'LOCAL' ? GOVERNANCE_DB_KEY_LOCAL : GOVERNANCE_DB_KEY;
  const dbCache = `${CACHE_PREFIX}${GOVERNANCE_DB_KEY}`;
  const resourceType = dbConnect;
  if (!governancePrismaClient[dbCache]) {
    const { systemSecret } = await fetchSecrets({}, null, dbCache, resourceType, null, SYSTEM);
    const dbUrl = getDbUrl(systemSecret);
    const databaseUrl = dbUrl;

    governancePrismaClient[dbCache] = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl
        }
      }
    });

    try {
      await governancePrismaClient[dbCache].$connect();
      logger.info(DATABASE_CONNECTION_SUCCESS_DEV);
    } catch (error) {
      logger.error(DATABASE_CONNECTION_ERROR);
      throw error;
    }
  }

  return governancePrismaClient[dbCache];
};

export default createGovernancePrismaClient;
