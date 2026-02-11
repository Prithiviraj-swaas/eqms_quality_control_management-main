import commonConstants from '../constants/common-constants.js';
import { fetchSecrets } from '../helpers/fetch-secrets-by-lambda.js';
import createClientPrisma from '../config/client-db-config.js';
import appConfig from '../config/app-config.js';
const {
  CACHE: { CACHE_PREFIX },
  LAMBDA_CONFIG: { DB_KEY, TENANT_KEY, DB_SCOPE, LOCAL_TENANT_APP },
  DB_CONFIG: {
    PRISMA_URL_PROTOCOL_DELIMITER,
    AT_SYMBOL,
    COLON,
    FORWARD_SLASH,
    STATEMENT_TIMEOUT
  }
} = commonConstants;

export function getDbUrl(dbCredentials) {
  const { DIALECT, USER_NAME, PASSWORD, HOST, PORT, DB_NAME, TIME_OUT } =
    dbCredentials;
  return `${DIALECT}${PRISMA_URL_PROTOCOL_DELIMITER}${USER_NAME}${COLON}${PASSWORD}${AT_SYMBOL}${HOST}${COLON}${PORT}${FORWARD_SLASH}${DB_NAME}${STATEMENT_TIMEOUT}${TIME_OUT}`;
}
async function connectDbMiddleware(req, res, next) {
  /**
   * Function Name: connectDbMiddleware
   * Params: req, res, next
   * Description: This function connect the database.
   * Author: Venkata Surya
   * Created: 23-12-2024
   * Classification: Confidential
   */

  try {
    const tenant_key = req.headers?.tenant_key;

    const { requestProcess: moduleName, uniqueId: correlationId } = req;
    const dbCache = `${CACHE_PREFIX}${tenant_key}${DB_KEY}`;
    const resourceType = DB_KEY;
    // get the DB config using lambda function
    const { decryptedData } = await fetchSecrets(
      { moduleName, uniqueId: correlationId },
      tenant_key,
      dbCache,
      resourceType,
      appConfig.NODE_ENV === 'LOCAL' ? LOCAL_TENANT_APP : DB_SCOPE,
      TENANT_KEY
    );
    const dbUrl = getDbUrl(decryptedData);
    // Create a DB connection pool dynamically based on the tenant's DB configuration
    const dbConnection = await createClientPrisma(dbCache, dbUrl);
    req.dbConnection = dbConnection;
    return next();
  } catch (error) {
    const err = error;
    throw err;
  }
}

export default connectDbMiddleware;
