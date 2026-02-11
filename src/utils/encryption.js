import bcrypt from 'bcrypt';
import commonConstants from '../constants/common-constants.js';
import crypto from 'crypto';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import { loggerMessages } from './logger-messages.js';
import logger from '../loggers/common-loggers.js';
import numbers from '../constants/number-constants.js';

const {
  ENCODE_TYPE: { BASE64, HEX, SHA256, UTF8, CIPHER_ALGORITHM, IV_LENGTH, ENCRYPTION_SEPARATOR }
} = commonConstants;
const {
  INFO,
  COMMON_METHODS: { DECRYPTION, ENCRYPTION, SHA256HASHING, CREATE_HASH_PASSWORD }
} = loggerConstants;

const {
  INFO: { START, END }
} = loggerMessages;
const { TEN: saltRounds } = numbers;
export const getHex = encryptionKey => {
  /**
   * Function Name: getHex
   * Params: encryptionKey
   * Description: This function decoded and converts key into hex.
   * Author: Venkata Surya
   * Created: 19-03-2025
    * Classification: Confidential
   */
  const binaryKey = Buffer.from(encryptionKey, BASE64);
  // Convert the binary key to a HEX string
  return binaryKey.toString(HEX);
};

export const encodeValue = data => {
  /**
   * Function Name: encodeValue
   * Params: data
   * Description: This function encode the data.
   * Author: Venkata Surya
   * Created: 19-03-2025
    * Classification: Confidential
   */
  return Buffer.from(data).toString(BASE64);
};

export const decodeValue = data => {
  /**
   * Function Name: decodeValue
   * Params: data
   * Description: This function decode the data.
   * Author: Venkata Surya
   * Created: 19-03-2025
    * Classification: Confidential
   */
  return Buffer.from(data, BASE64);
};

export const createSHA256Token = async ({
  keyword,
  encryptionKey,
  correlationId,
  moduleName,
  methodName = SHA256HASHING,
  methodType
}) => {
  /**
   * Function Name: createSHA256Token
   * Params: keyword, encryptionKey, correlationId, moduleName,methodName, methodType
   * Description: This function create sha256 hmac token.
   * Author: Venkata Surya
   * Created: 19-03-2025
    * Classification: Confidential
   */
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName,
    type: INFO,
    moduleName
  };
  // Log the start
  commonLoggerObj.message = START({
    moduleName,
    process: methodName,
    type: methodType
  });
  const messageObj = createLogMessageObj(commonLoggerObj);
  logger.info(messageObj);

  // Perform the main operation
  const token = crypto.createHmac(SHA256, encryptionKey).update(keyword?.toLowerCase()).digest(HEX);

  // Log the successful completion
  commonLoggerObj.message = END({
    moduleName,
    process: methodName,
    type: methodType
  });
  const successMessageObj = createLogMessageObj(moduleName, commonLoggerObj);
  logger.info(successMessageObj);
  return token;
};

export const dataEncryption = async ({
  keyword,
  encryptionKey,
  correlationId,
  moduleName,
  methodName = ENCRYPTION,
  methodType
}) => {
  /**
   * Function Name: dataEncryption
   * Params: keyword, encryptionKey, correlationId, moduleName,methodName, methodType
   * Description: This function encrypted the data as per PII standard.
   * Author: Venkata Surya
   * Created: 19-03-2025
    * Classification: Confidential
   */
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName,
    type: INFO,
    moduleName
  };
  // Log the start
  commonLoggerObj.message = START({
    moduleName,
    process: methodName,
    type: methodType
  });
  const messageObj = createLogMessageObj(commonLoggerObj);
  logger.info(messageObj);

  // Perform the main operation
  const bufferedKey = decodeValue(encryptionKey);
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(CIPHER_ALGORITHM, bufferedKey, iv);
  let encryptedData = cipher.update(keyword, UTF8, HEX);
  encryptedData += cipher.final(HEX);
  const authTag = cipher.getAuthTag();
  // Combine IV, encrypted data, and auth tag using a separator
  const encryptedString = [iv.toString(HEX), encryptedData, authTag.toString(HEX)].join(
    ENCRYPTION_SEPARATOR
  );

  // Log the successful completion
  commonLoggerObj.message = END({
    moduleName,
    process: methodName,
    type: methodType
  });
  const successMessageObj = createLogMessageObj(moduleName, commonLoggerObj);
  logger.info(successMessageObj);
  return encryptedString;
};

export const dataDecryption = async ({
  encryptedData,
  encryptionKey,
  correlationId,
  moduleName,
  methodName = DECRYPTION,
  methodType
}) => {
  /**
   * Function Name: dataDecryption
   * Params: keyword, encryptionKey, correlationId, moduleName,methodName, methodType
   * Description: This function decrypt the encrypted data.
   * Author: Venkata Surya
   * Created: 19-03-2025
    * Classification: Confidential
   */
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName,
    type: INFO,
    moduleName
  };
  // Log the start
  commonLoggerObj.message = START({
    moduleName,
    process: methodName,
    type: methodType
  });
  const messageObj = createLogMessageObj(commonLoggerObj);
  logger.info(messageObj);

  // Perform the main operation
  const bufferedKey = decodeValue(encryptionKey);
  const [ivHex, encryptedHex, authTagHex] = encryptedData.split(ENCRYPTION_SEPARATOR);
  // Convert IV and Auth Tag from hex to buffer
  const iv = Buffer.from(ivHex, HEX);
  const authTag = Buffer.from(authTagHex, HEX);
  const decipher = crypto.createDecipheriv(CIPHER_ALGORITHM, bufferedKey, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encryptedHex, HEX, UTF8);
  decrypted += decipher.final(UTF8);

  // Log the successful completion
  commonLoggerObj.message = END({
    moduleName,
    process: methodName,
    type: methodType
  });
  const successMessageObj = createLogMessageObj(moduleName, commonLoggerObj);
  logger.info(successMessageObj);
  return decrypted;
};

export const createPasswordHash = async ({
  keyword,
  correlationId,
  moduleName,
  methodName = CREATE_HASH_PASSWORD,
  methodType
}) => {
  /**
   * Function Name: createPasswordHash
   * Params: keyword, correlationId, moduleName,methodName, methodType
   * Description: This function hash the password with bcrypt package.
   * Author: Akash Sasidharan
   * Created: 29-12-2024
    * Classification: Confidential
   */
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName,
    type: INFO,
    moduleName
  };
  // Log the start
  commonLoggerObj.message = START({
    moduleName,
    process: methodName,
    type: methodType
  });
  const messageObj = createLogMessageObj(commonLoggerObj);
  logger.info(messageObj);

  // Perform the main operation
  const hashedPassword = await bcrypt.hash(keyword, saltRounds);
  // Log the successful completion
  commonLoggerObj.message = END({
    moduleName,
    process: methodName,
    type: methodType
  });
  const successMessageObj = createLogMessageObj(moduleName, commonLoggerObj);
  logger.info(successMessageObj);
  return hashedPassword;
};

// Reusable function to handle encryption
export const encryptData = async (keyword, encryptionKey, loggerPayload) => {
  return await dataEncryption({
    keyword,
    encryptionKey,
    ...loggerPayload
  });
};

// Reusable function to handle decryption
export const decryptData = async (keyword, encryptionKey, loggerPayload) => {
  const commonLoggerObj = {
    uniqueId: loggerPayload.correlationId,
    methodName:DECRYPTION,
    type: INFO,
    moduleName:loggerPayload.moduleName,
  };
  // Log the start
  commonLoggerObj.message = START({
    moduleName:commonLoggerObj.moduleName,
    process: commonLoggerObj.methodName,
    type:commonLoggerObj.type,
  });
  const startLog = createLogMessageObj(commonLoggerObj);
  logger.info(startLog);
  return await dataDecryption({
    encryptedData: keyword.toString(UTF8),
    encryptionKey,
    ...loggerPayload
  });
};

// Reusable function to handle contact token creation
export const createContactToken = async (keyword, encryptionKey, loggerPayload) => {
  return await createSHA256Token({
    keyword,
    encryptionKey: getHex(encryptionKey),
    ...loggerPayload
  });
};
