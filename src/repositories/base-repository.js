import BaseDataAccessLayer from '../DAL/base-dal.js';
import baseRepoDalConstants from '../constants/base-repo-dal-constants.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
import commonConstants from '../constants/common-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import numbers from '../constants/number-constants.js';

/**
 *Classification : Confidential
 **/

const {
  BASE_REPO_DAL: {
    REPO: { CREATE_MANY_RECORD, FETCH_RECORD, UPDATE_RECORD, UPDATE_MANY_RECORD,
      FETCH_ID_USING_SLUG,
      FETCH_MAX_REF_ID_TO_INSERT_NEW_RECORD,
      ITERATIVE_UPDATE_MULTI_RECORDS
    }
  }
} = baseRepoDalConstants;
const {
  MODULE_TYPE: { REPO },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE }
  },
  BOOLEAN: { TRUE, FALSE }, DB_CONSTANT: { INACTIVE_RECORD, ACTIVE_RECORD, BASE_VERSION }
} = commonConstants;
const {
  ONE,
  DECIMAL: { FLOAT_ONE, FLOAT_ZERO_ONE }
} = numbers;
const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;
class BaseRepository {
  constructor() {
    this.baseDataAccessLayer = new BaseDataAccessLayer();
  }
  async createRecord({ prisma, model, data, latestVersion, correlationId, moduleName }) {
    /**
     * Function Name: createRecord
     * Param: prisma, model, data, latestVersion
     * Description: this function is used to insert multiple records in the table
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: CREATE_MANY_RECORD,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: INSERT, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await this.baseDataAccessLayer.mainTableInsert({
        prisma,
        model,
        data,
        correlationId,
        moduleName
      });
      const historyData = result.map(item => {
        const { id, ...historyRecord } = item;
        historyRecord[`fk_${model}_id`] = id;
        historyRecord.valid_from_date = item.created_date;
        historyRecord.version = latestVersion;
        return historyRecord;
      });
      model = `${model}_history`;
      await this.baseDataAccessLayer.historyTableInsert({
        prisma,
        model,
        data: historyData,
        correlationId,
        moduleName
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async fetchRecord({ prisma, model, data, orderBy, correlationId, moduleName }) {
    /**
     * Function Name: fetchRecord
     * Param: prisma, model, data, orderBy
     * Description: this function is used to fetch the record from the table
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_RECORD,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: FETCH, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const response = await this.baseDataAccessLayer.fetchRecord({
        prisma,
        model,
        condition: data,
        orderBy,
        correlationId,
        moduleName
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async updateRecord({
    prisma,
    model,
    data,
    condition,
    modifiedBy,
    modifiedDate,
    correlationId,
    moduleName,
    version = FALSE,
    useTransaction = true // New flag to decide transaction usage
  }) {
    /**
     * Function Name: updateRecord
     * Description: Updates record in main table and history table with optional transaction
     * Author: Esakkiraja
     * Updated: 22-10-2025
     * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_RECORD,
      type: INFO,
      module: moduleName
    };

    try {
      const messageObj = { process: UPDATE, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      // Core logic encapsulated as a reusable inner function
      const transactionRunner = async db => {
        const historyColumn = `fk_${model}_id`;
        const historyCondition = condition?.id
          ? { ...condition, [historyColumn]: condition.id, id: undefined }
          : condition;

        // Handle version increment if applicable
        if (version === TRUE) {
          const mainTableRes = await this.baseDataAccessLayer.fetchRecord({
            prisma: db,
            model,
            data: condition,
            orderBy: [{ created_date: 'desc' }, { id: 'desc' }]
          });

          const currentVersion = parseFloat(mainTableRes?.version) || FLOAT_ONE;
          data.version = parseFloat((currentVersion + FLOAT_ZERO_ONE).toFixed(ONE));
        }

        // Update main table
        const result = await this.baseDataAccessLayer.mainTableUpdate({
          prisma: db,
          model,
          data,
          condition,
          modifiedBy,
          modifiedDate,
          correlationId,
          moduleName
        });

        // Update history table
        const historyModel = `${model}_history`;
        const historyTableRes = await this.baseDataAccessLayer.fetchRecord({
          prisma: db,
          model: historyModel,
          data: condition,
          orderBy: [{ created_date: 'desc' }, { id: 'desc' }]
        });

        const latestVersion = (parseFloat(historyTableRes?.version) || FLOAT_ONE) + FLOAT_ZERO_ONE;

        await this.baseDataAccessLayer.historyTableUpdate({
          prisma: db,
          model: historyModel,
          data: {
            record_status: 0,
            valid_to_date: modifiedDate,
            modified_by: modifiedBy,
            modified_date: modifiedDate
          },
          condition: historyCondition,
          correlationId,
          moduleName
        });

        const historyData = result.map(item => {
          const { id, ...historyRecord } = item;
          historyRecord[historyColumn] = id;
          historyRecord.valid_from_date = item.created_date;
          historyRecord.version = latestVersion;
          historyRecord.record_status = 1;
          return historyRecord;
        });

        await this.baseDataAccessLayer.historyTableInsert({
          prisma: db,
          model: historyModel,
          data: historyData,
          correlationId,
          moduleName
        });

        return result;
      };

      // Flag-based logic: Transaction or direct execution
      const response = useTransaction
        ? await prisma.$transaction(async tx => transactionRunner(tx))
        : await transactionRunner(prisma);

      commonLoggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(commonLoggerObj));

      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }

  async updateManyRecord({
    prisma,
    model,
    data,
    condition,
    modifiedBy,
    modifiedDate,
    correlationId,
    moduleName
  }) {
    /**
     * Function Name: updateManyRecord
     * Param: prisma,model, data, condition, modifiedBy, modifiedDate
     * Description: this function is used to update multiple records in the table
     * Note: Handles both standalone execution and execution within an existing transaction
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE_MANY_RECORD,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: UPDATE, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Core logic encapsulated as a reusable inner function
      const transactionRunner = async db => {
        const result = await this.baseDataAccessLayer.mainTableDelete({
          prisma: db,
          model,
          condition,
          correlationId,
          moduleName
        });
        const historyModel = `${model}_history`;
        const historyTableRes = await this.baseDataAccessLayer.fetchRecord({
          prisma: db,
          model: historyModel,
          data: { ...condition, record_status: 1 },
          orderBy: [{ created_date: 'desc' }, { id: 'desc' }],
          correlationId,
          moduleName
        });
        const latestVersion = (parseFloat(historyTableRes?.version) || FLOAT_ONE) + FLOAT_ZERO_ONE;
        await this.baseDataAccessLayer.historyTableUpdate({
          prisma: db,
          model: historyModel,
          data: {
            record_status: 0,
            valid_to_date: modifiedDate,
            modified_by: modifiedBy,
            modified_date: modifiedDate
          },
          condition: { ...condition, record_status: 1 },
          correlationId,
          moduleName
        });
        data = data.map(item => ({ ...item, created_date: historyTableRes.created_date }));
        await this.createRecord({
          prisma: db,
          model,
          data,
          latestVersion,
          correlationId,
          moduleName
        });
        return result;
      };

      // Check if we're already in a transaction
      // If prisma.$transaction is not a function, we're already in a transaction
      const response = typeof prisma.$transaction === 'function'
        ? await prisma.$transaction(async db => transactionRunner(db))
        : await transactionRunner(prisma);

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async fetchAllRecord({ prisma, model, data, orderBy, joins, correlationId, moduleName }) {
    /**
     * Function Name: fetchAllRecord
     * Param: prisma, model, data, orderBy
     * Description: this function is used to fetch the record from the table
     * Author: Venkata Surya
     * Created: 22-07-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_RECORD,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: FETCH, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const response = await this.baseDataAccessLayer.fetchAllRecord({
        prisma,
        model,
        condition: data,
        orderBy,
        joins,
        correlationId,
        moduleName
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }

  async fetchIdUsingSlug({ prisma, model, condition, correlationId, moduleName }) {
    /**
     * Function Name: fetchIdUsingSlug
     * Param: prisma, model, data, orderBy
     * Description: this function is used to fetch the record from the table
     * Author: venkata surya
     * Created: 22-07-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_ID_USING_SLUG,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: FETCH, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const response = await this.baseDataAccessLayer.fetchRecordIdBySlug({
        prisma,
        model,
        condition,
        correlationId,
        moduleName
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async fetchMaxRefIdToInsertNewRecord({ prisma, model, condition, correlationId, moduleName }) {
    /**
     * Function Name: fetchMaxRefIdToInsertNewRecord
     * Param: prisma, model, data, orderBy
     * Description: this function is used to fetch the record from the table
     * Author: venkata surya
     * Created: 22-07-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_MAX_REF_ID_TO_INSERT_NEW_RECORD,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: FETCH, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const response = await this.baseDataAccessLayer.fetchMaxRefIdToInsertNewRecord({
        prisma,
        model,
        condition,
        correlationId,
        moduleName
      });
      const FinalReferenceId = (response._max.ref_id || numbers.ZERO) + numbers.ONE;
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return FinalReferenceId;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async iterativeMultiRecordsUpdateWithTransaction({
    prisma,
    model,
    payload,
    modifiedBy,
    modifiedDate,
    correlationId,
    moduleName
  }) {
    /**
     * Function Name: iterativeMultiRecordsUpdateWithTransaction
     * Param: prisma, model, payload, modifiedBy,modifiedDate
     * Description: this function is used to update the record in the table
     * Author: Aruna
     * Created: 07-05-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: ITERATIVE_UPDATE_MULTI_RECORDS,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: UPDATE, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const response = await prisma.$transaction(async db => {
        const historyColumn = `fk_${model}_id`;
        // Loop through the payload
        const records = payload.map(async item => {
          const historyCondition = item.condition?.id
            ? { ...item.condition, [historyColumn]: item.condition.id, id: undefined }
            : item.condition;
          const result = await this.baseDataAccessLayer.mainTableUpdate({
            prisma: db,
            model,
            data: item.data,
            condition: item.condition,
            modifiedBy,
            modifiedDate,
            correlationId,
            moduleName
          });
          const historyModel = `${model}_history`;
          const historyTableRes = await this.baseDataAccessLayer.fetchRecord({
            prisma: db,
            model: historyModel,
            condition: historyCondition,
            orderBy: [{ created_date: 'desc' }, { id: 'desc' }]
          });
          const latestVersion = (parseFloat(historyTableRes?.version) || BASE_VERSION) + 0.1;
          await this.baseDataAccessLayer.historyTableUpdate({
            prisma: db,
            model: historyModel,
            data: {
              record_status: INACTIVE_RECORD,
              valid_to_date: modifiedDate,
              modified_by: modifiedBy,
              modified_date: modifiedDate
            },
            condition: historyCondition,
            correlationId,
            moduleName
          });
          const historyData = result.map(record => {
            const { id, ...historyRecord } = record;
            historyRecord[historyColumn] = id;
            historyRecord.valid_from_date = record.created_date;
            historyRecord.version = latestVersion;
            historyRecord.record_status = ACTIVE_RECORD;
            return historyRecord;
          });
          await this.baseDataAccessLayer.historyTableInsert({
            prisma: db,
            model: historyModel,
            data: historyData,
            correlationId,
            moduleName
          });
          return result;
        });
        // Wait for all promises to resolve
        const results = await Promise.all(records);
        return results.flat();
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
}

export default BaseRepository;
