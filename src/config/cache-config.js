import { NodeCacheWrapper, RedisCache } from './cache.js';
import appConfig from './app-config.js';
import commonConstants from '../constants/common-constants.js';
import logger from '../loggers/common-loggers.js';

const {
  CACHE: { NODE_CACHE, REDIS_CACHE, EXPIRY_TIME, CHECK_PERIOD },
} = commonConstants;

const cacheType = appConfig.CACHE_TYPE || NODE_CACHE;

let cacheInstance;

const createCacheConnection = async () => {
  if (!cacheInstance) {
    if (cacheType === REDIS_CACHE) {
      cacheInstance = new RedisCache({
        host: appConfig.REDIS_HOST,
        port: appConfig.REDIS_PORT,
      });
    } else {
      cacheInstance = new NodeCacheWrapper({
        stdTTL: EXPIRY_TIME,
        checkperiod: CHECK_PERIOD,
      });
    }
    logger.info('Cache connection created:');
  } else {
    logger.info('Reusing existing cache connection:');
  }
  return cacheInstance;
};

export default createCacheConnection;
