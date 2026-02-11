/**
 * File Name: goods-inward-decryption-helper.js
 * Description: Helper for decrypting vendor names in goods inward records
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

import { decryptData } from '../utils/encryption.js';
import { fetchSecrets } from './fetch-secrets-by-lambda.js';
import { createLogMessageObj } from './loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
import commonConstants from '../constants/common-constants.js';
import goodsInwardConstants from '../constants/goods-inward-constants.js';

const {
  INFO,
  ERROR,
  COMMON_METHODS: { DECRYPTION }
} = loggerConstants;
const {
  LAMBDA_CONFIG: { KMS_KEY_SUFFIX, DEK_KEY, TENANT_APP, TENANT_KEY },
  CACHE: { CACHE_PREFIX }
} = commonConstants;

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_GOODS_INWARD_LIST }
} = goodsInwardConstants;

/**
 * Helper class for decrypting vendor names in goods inward records
 */
class GoodsInwardDecryptionHelper {
  /**
   * @confidential
   * @author Venkata Surya
   * @created 2025-10-29
   * @description Decrypts vendor name from encrypted field in goods inward records
   * @function decryptVendorName
   * @param {Array|Object} goodsInwardData - Goods inward data to decrypt vendor names
   * @param {Object} payload - Request payload containing tenant info
   * @param {string} correlationId - Correlation ID for logging
   * @returns {Promise<Array|Object>} Goods inward data with decrypted vendor names
   * @throws {Error} If decryption process fails
   */
  static async decryptVendorName(goodsInwardData, payload, correlationId) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_GOODS_INWARD_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const loggerPayload = {
        correlationId,
        moduleName: MODULE_NAME,
        methodType: DECRYPTION
      };

      const keyCache = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
      const { decryptedData: encryptionKey } = await fetchSecrets(
        payload,
        payload.tenantKey,
        keyCache,
        DEK_KEY,
        TENANT_APP,
        TENANT_KEY
      );

      // Handle both single record and array cases
      const goodsInwardArray = Array.isArray(goodsInwardData)
        ? goodsInwardData
        : [goodsInwardData];

      const decryptedData = await Promise.allSettled(
        goodsInwardArray.map(async item => {
          const decryptedItem = { ...item };

          // Decrypt vendor name
          if (item.vendor_name) {
            try {
              decryptedItem.vendor_name = await decryptData(
                item.vendor_name,
                encryptionKey,
                loggerPayload
              );
            } catch (decryptError) {
              logger.info(`Failed to decrypt vendor name: ${decryptError.message}`);
              decryptedItem.vendor_name = null;
            }
          }

          return decryptedItem;
        })
      );

      const finalData = decryptedData.map((result, index) => {
        if (result.status === 'fulfilled') {
          return result.value;
        } else {
          logger.error(
            `Failed to decrypt goods inward data for index ${index}: ${result.reason}`
          );
          const originalItem = goodsInwardArray[index];
          return {
            ...originalItem,
            vendor_name: null
          };
        }
      });

      return Array.isArray(goodsInwardData) ? finalData : finalData[0];
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default GoodsInwardDecryptionHelper;
