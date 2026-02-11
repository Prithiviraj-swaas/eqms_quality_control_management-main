/**
 * File Name: nomenclature-repository.js
 * Classification: Confidential
 **/
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';
import BaseRepository from './base-repository.js';
import numbers from '../constants/number-constants.js';

const {
  MODULE_TYPE: { REPO },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  }
  // STATUS_VALUE intentionally omitted (not used)
} = commonConstants;
const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;
const { ZERO } = numbers;

class NomenclatureRepository extends BaseRepository {
  /**
   * Fetches template ref_id from eqms_entity_template by slug (mandatory)
   * and optionally joins category by entity_type string match
   * @param {Object} params
   * @param {Object} params.prisma
   * @param {string} params.slug
   * @param {string} [params.category] - category's entity_type (optional)
   * @param {string} params.correlationId
   * @param {string} params.moduleName
   * @returns {Promise<number|null>} template ref_id or null
   */
  async fetchTemplateIdBySlug({ prisma, slug, category, correlationId, moduleName }) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: 'fetchTemplateIdBySlug',
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = {
        process: FETCH,
        module: moduleName,
        type: REPO
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = { slug };
      const joins = {
        select: {
          ref_id: true
        }
      };

      // Add category filter if provided
      if (category) {
        whereCondition.eqms_nomenclature_category = {
          entity_type: category
        };
      }

      const records = await this.fetchAllRecord({
        prisma,
        model: 'eqms_entity_template',
        data: whereCondition,
        joins,
        correlationId,
        moduleName
      });

      const result = records && records.length > ZERO ? records[ZERO] : null;
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result ? result.ref_id : null;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  }
}

export default new NomenclatureRepository();
