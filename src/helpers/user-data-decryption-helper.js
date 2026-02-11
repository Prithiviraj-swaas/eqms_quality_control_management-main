import { decryptData } from '../utils/encryption.js';
import { loggerMessages } from '../utils/logger-messages.js';
import loggerConstants from '../constants/logger-constants.js';
import logger from '../loggers/common-loggers.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';

const { INFO, COMMON_METHODS: { DECRYPT_USER_DATA_HELPER } } = loggerConstants;

const {
  INFO: { START, END },
} = loggerMessages;
class DecryptData {
  static async decryptUserData(user, encryptionKey, loggerPayload) {
    let decryptedContacts = {};
    const commonLoggerObj = {
      uniqueId: loggerPayload.correlationId,
      methodName: DECRYPT_USER_DATA_HELPER,
      type: INFO,
      moduleName: loggerPayload.moduleName,
    };
    // Log the start
    commonLoggerObj.message = START({
      moduleName: commonLoggerObj.moduleName,
      process: commonLoggerObj.methodName,
      type: commonLoggerObj.type,
    });
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    // Log the start
    if (user.contact) {
      decryptedContacts = await Promise.all(
        user.contact.map(async contact => ({
          ...contact,
          contact: await decryptData(contact.contact, encryptionKey, loggerPayload)
        }))
      );
    }
    commonLoggerObj.message = END({
      moduleName: commonLoggerObj.moduleName,
      process: commonLoggerObj.methodName,
      type: commonLoggerObj.type,
    });
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
    return {
      ...user,
      firstName: await decryptData(user.firstName, encryptionKey, loggerPayload),
      lastName: await decryptData(user.lastName, encryptionKey, loggerPayload),
      contact:decryptedContacts
    };
  }
}
export default DecryptData;