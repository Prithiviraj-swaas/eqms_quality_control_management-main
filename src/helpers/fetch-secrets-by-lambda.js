import getCredentialsByLambda from './fetch-secret-helper.js';
import createCacheConnection from '../config/cache-config.js';
import numbers from '../constants/number-constants.js';
import logger from '../loggers/common-loggers.js';
const { TWO_THOUSAND_SEVEN_HUNDRED, ONE_DAY_IN_SECONDS } = numbers;

export const fetchSecrets = async (
  data,
  tenantKey,
  cacheKey,
  resourceType,
  service,
  scope,
  requestTemporaryCredentials = false
) => {
  /**
   * Function Name: fetchSecrets
   * Params: data
   * Description: This common function helps to fetch secrets from cache or secrets manager.
   * Author: Venkata Surya
   * Created: 30-01-2025
    * Classification: Confidential
   */
  try {
    // Perform the main operation
    const cache = await createCacheConnection();
    //Get secrets from cache
    let keyConfig = await cache.get(cacheKey);
    //Check if the secrets already exists
    if (!keyConfig) {
      //Get secrets from secrets manager
      keyConfig = await getCredentialsByLambda({
        resourceType,
        tenantKey,
        requestTemporaryCredentials,
        service,
        scope
      });
      //Set secrets to cache
      requestTemporaryCredentials
        ? cache.set(cacheKey, keyConfig, TWO_THOUSAND_SEVEN_HUNDRED)
        : cache.set(cacheKey, keyConfig, ONE_DAY_IN_SECONDS);
    }
    return keyConfig;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};
