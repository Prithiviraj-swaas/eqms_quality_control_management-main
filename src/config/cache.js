import NodeCache from 'node-cache';
import { promisify } from 'util';
import redis from 'redis';

import commonConstants from '../constants/common-constants.js';
import errorHelper from '../helpers/error-helpers.js';

const {
  HTTP_STATUS: { NOT_IMPLEMENTED },
  ERROR_MESSAGES: { METHOD_NOT_IMPLEMENTED }
} = commonConstants;

import logger from '../loggers/common-loggers.js';

const errMsg = errorHelper.setErrorObj(NOT_IMPLEMENTED, METHOD_NOT_IMPLEMENTED);

/**
 * Abstract Cache Interface — defines expected async contract.
  * Classification: Confidential
 */
class CacheInterface {
  async get(key) {
    throw errMsg;
  }

  async set(key, value, ttl) {
    throw errMsg;
  }

  async del(key) {
    throw errMsg;
  }
}

/**
 * NodeCache wrapper with async interface
  * Classification: Confidential
 */
export class NodeCacheWrapper extends CacheInterface {
  constructor(options) {
    super();
    this.cache = new NodeCache(options);
  }

  async get(key) {
    return this.cache.get(key);
  }

  async set(key, value, ttl) {
    this.cache.set(key, value, ttl);
  }

  async del(key) {
    this.cache.del(key);
  }
}

/**
 * Redis Cache wrapper (requires Redis v4+)
  * Classification: Confidential
 */
export class RedisCache extends CacheInterface {
  constructor(options) {
    super();
    this.client = redis.createClient(options);

    this.client.on('error', err => {
      logger.error('Redis connection error:', err);
    });

    // Promisify redis methods for backwards compatibility with callback-based style
    this.getAsync = promisify(this.client.get).bind(this.client);
    this.setAsync = promisify(this.client.set).bind(this.client);
    this.delAsync = promisify(this.client.del).bind(this.client);
  }

  async connect() {
    if (!this.client.isOpen) {
      await this.client.connect();
    }
  }

  async get(key) {
    return await this.getAsync(key);
  }

  async set(key, value, ttl) {
    if (ttl) {
      await this.setAsync(key, value, 'EX', ttl);
    } else {
      await this.setAsync(key, value);
    }
  }

  async del(key) {
    await this.delAsync(key);
  }
}

