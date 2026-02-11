import baseRepoDalConstants from '../constants/base-repo-dal-constants.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
import commonConstants from '../constants/common-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
const {
  BASE_REPO_DAL: {
    DAL: {
      MAIN_TABLE_INSERT,
      HISTORY_TABLE_INSERT,
      FETCH_RECORD,
      MAIN_TABLE_UPDATE,
      HISTORY_TABLE_UPDATE,
      MAIN_TABLE_DELETE,
      FETCH_MAX_REF_ID_TO_INSERT_NEW_RECORD_DAL
    }
  }
} = baseRepoDalConstants;
const {
  MODULE_TYPE: { DAL },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, INSERT, UPDATE, DELETE }
  }
} = commonConstants;
const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;
class BaseDataAccessLayer {
  async mainTableInsert({ prisma, model, data, correlationId, moduleName }) {
    /**
     * Function Name: mainTableInsert
     * Param: prisma, model, data, correlationId
     * Description: this function is used to insert the multiple records in the table
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: MAIN_TABLE_INSERT,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: INSERT, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].createManyAndReturn({ data });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }

  async historyTableInsert({ prisma, model, data, correlationId, moduleName }) {
    /**
     * Function Name: historyTableInsert
     * Param: prisma, model, data, correlationId
     * Description: this function is used to insert multiple records in the history table
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: HISTORY_TABLE_INSERT,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: INSERT, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].createMany({ data });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }

  async fetchRecord({ prisma, model, condition, orderBy, correlationId, moduleName }) {
    /**
     * Function Name: fetchRecord
     * Param: prisma, model, condition, orderBy, correlationId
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
      const messageObj = { process: FETCH, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].findFirst({
        where: condition,
        orderBy: orderBy
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }

  async mainTableUpdate({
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
     * Function Name: mainTableUpdate
     * Param: prisma, model, data, condition, modifiedBy, modifiedDate, correlationId
     * Description: this function is used to update the record in the table.
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: MAIN_TABLE_UPDATE,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: UPDATE, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].updateManyAndReturn({
        where: condition,
        data: { ...data, modified_by: modifiedBy, modified_date: modifiedDate }
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }
  async historyTableUpdate({ prisma, model, data, condition, correlationId, moduleName }) {
    /**
     * Function Name: historyTableUpdate
     * Param: prisma, model, data, condition, correlationId
     * Description: this function is used to update the record in the table.
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: HISTORY_TABLE_UPDATE,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: UPDATE, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].updateMany({
        where: condition,
        data: data
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }

  async mainTableDelete({ prisma, model, condition, correlationId, moduleName }) {
    /**
     * Function Name: mainTableDelete
     * Param: prisma, model, condition, correlationId
     * Description: this function is used to delete the record from the table.
     * Author: Esakkiraja
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: MAIN_TABLE_DELETE,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: DELETE, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].deleteMany({ where: condition });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }
  async fetchAllRecord({ prisma, model, condition, orderBy, joins, correlationId, moduleName }) {
    /**
     * Function Name: fetchAllRecord
     * Param: prisma, model, condition, orderBy, correlationId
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
      const messageObj = { process: FETCH, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].findMany({ where: condition, ...joins, orderBy: orderBy });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }
  async fetchRecordIdBySlug({ prisma, model, condition, correlationId, moduleName }) {
    /**
     * Function Name: fetchRecordIdBySlug
     * Param: prisma, model, condition, orderBy, correlationId
     * Description: this function is used to fetch the record from the table
     * Author: venkata surya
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
      const messageObj = { process: FETCH, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].findFirst({
        where: condition,
        select: {
          ref_id: true
        }
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }
  async fetchMaxRefIdToInsertNewRecord({ prisma, model, condition, correlationId, moduleName }) {
    /**
     * Function Name: fetchMaxRefIdToInsertNewRecord
     * Param: prisma, model, condition, orderBy, correlationId
     * Description: this function is used to fetch the record from the table
     * Author: venkata surya
     * Created: 19-02-2025
      * Classification: Confidential
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_MAX_REF_ID_TO_INSERT_NEW_RECORD_DAL,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: FETCH, module: moduleName, type: DAL };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const result = await prisma[model].aggregate({
        _max: {
          ref_id: true,
        },
        where:condition
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.error(messageObj);
      throw error;
    }
  }
}

export default BaseDataAccessLayer;
