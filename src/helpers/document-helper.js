import commonConstants from '../constants/common-constants.js';
import logger from '../loggers/common-loggers.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from './loggers-helper.js';
import loggerConstants from '../constants/logger-constants.js';
import appConfig from '../config/app-config.js';
import axios from 'axios';
import FormData from 'form-data';
import endpoints from '../constants/api-path-constants.js';
import errorHelpers from '../helpers/error-helpers.js';
const { DMS_SERVICE_URL } = appConfig;
const {
  DMS_UPLOAD_SERVICE_PATH,
  DMS_DELETE_SERVICE_PATH,
  DMS_FETCH_SERVICE_PATH,
  DMS_VERSION_FETCH_PATH
} = endpoints;
const dmsDocumentUploadUrl = `${DMS_SERVICE_URL}${DMS_UPLOAD_SERVICE_PATH}`;
const dmsDocumentDeleteUrl = `${DMS_SERVICE_URL}${DMS_DELETE_SERVICE_PATH}`;
const dmsDocumentFetchUrl = `${DMS_SERVICE_URL}${DMS_FETCH_SERVICE_PATH}`;
const dmsVersionFetchUrl = `${DMS_SERVICE_URL}${DMS_VERSION_FETCH_PATH}`;
const {
  COMMON_METHODS: {
    UPLOAD_DOCUMENT_HELPER,
    DELETE_DOCUMENT_HELPER,
    DOCUMENT_UPLOAD_HELPER,
    FETCH_DOCUMENT_HELPER,
    FETCH_DOCUMENT_VERSION_HELPER
  }
} = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;
const {
  MODULE_TYPE: { HELPERS: type },
  FILE: {
    INPUT_FIELDS: { FILES, STATUS, META_DATA, UPDATE_META_DATA }
  },
  DB_CONSTANT: { ACTIVE_RECORD },
  DATATYPES: { STRING }
} = commonConstants;
export const uploadDocument = async reqObj => {
  /**
   * Function Name: addProject
   * Classification : Confidential
   * Params: data
   * Description: Function uploads the document
   * Author: Aravind Sekar
   * Created: 17-02-2025
   */
  const { correlationId, moduleName, payload } = reqObj;
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: UPLOAD_DOCUMENT_HELPER,
    type,
    moduleName
  };
  const { tenantKey, orgId, authorization, formData, rbacToken, roleId } = payload;
  try {
    // Start the logs
    commonLoggerObj.message = START({
      moduleName,
      process: UPLOAD_DOCUMENT_HELPER,
      type
    });
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.info(messageObj);
    // Perform the main operation
    const { data } = await axios.post(dmsDocumentUploadUrl, formData, {
      headers: {
        tenant_key: tenantKey,
        organization_id: orgId,
        rbac_token: rbacToken,
        Authorization: authorization,
        role_id: roleId
      }
    });
    // Log the successful completion
    commonLoggerObj.message = END({
      moduleName,
      process: UPLOAD_DOCUMENT_HELPER,
      type
    });
    const successMessageObj = createLogMessageObj(commonLoggerObj);
    logger.info(successMessageObj);
    return data.data;
  } catch (error) {
    const err = error;
    throw err;
  }
};
export const deleteDocument = async reqObj => {
  /**
   * Function Name: deleteDocument
   * Classification : Confidential
   * Params: data
   * Description: Helper function to delete document
   * Author: Aravind Sekar
   * Created: 20-02-2025
   */
  const { correlationId, moduleName, payload } = reqObj;

  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: DELETE_DOCUMENT_HELPER,
    type,
    moduleName
  };
  const { tenantKey, orgId, authorization, rbacToken, mediaIds, roleId } = payload;
  try {
    // Start the logs
    commonLoggerObj.message = START({
      moduleName,
      process: DELETE_DOCUMENT_HELPER,
      type
    });
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.info(messageObj);
    // Perform the main operation
    for (const id of mediaIds) {
      await axios.delete(`${dmsDocumentDeleteUrl}${id}`, {
        headers: {
          tenant_key: tenantKey,
          organization_id: orgId,
          Authorization: authorization,
          rbac_token: rbacToken,
          role_id: roleId
        }
      });
      const deleteLogMsg = {
        uniqueId: correlationId,
        message: 'Document deleted successfully'
      };
      logger.info(createLogMessageObj(deleteLogMsg));
    }
    // Log the successful completion
    commonLoggerObj.message = END({
      moduleName,
      process: DELETE_DOCUMENT_HELPER,
      type
    });
    const successMessageObj = createLogMessageObj(commonLoggerObj);
    logger.info(successMessageObj);
    return { success: true };
  } catch (error) {
    if (error.response?.status) {
      throw errorHelpers.setErrorObj(error.response.data.code, error.response.data.message);
    } else throw error;
  }
};

export const documentUploadHelper = async reqObj => {
  /**
   * Function Name: documentUploadHelper
   * Classification : Confidential
   * Params: data
   * Description: Helper function to upload document
   * Author: Aravind Sekar
   * Created: 03-04-2025
   */
  const { correlationId, moduleName, payload } = reqObj;
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: DOCUMENT_UPLOAD_HELPER,
    type,
    moduleName
  };
  const { tenantKey, orgId, authorization, rbacToken, roleId, files, metaData } = payload;
  try {
    // Start the logs
    commonLoggerObj.message = START({
      moduleName,
      process: DOCUMENT_UPLOAD_HELPER,
      type
    });
    const messageObj = createLogMessageObj(commonLoggerObj, moduleName);
    logger.info(messageObj);
    // Perform the main operation
    let documentUpload = [];
    const draftFileIds = [];

    if (typeof metaData === STRING) {
      const parsedMetaData = JSON.parse(metaData);
      // Initialize an empty array to store file_ids

      // Loop through the parsedMetaData object
      for (const key in parsedMetaData) {
        if (
          parsedMetaData[key].hasOwnProperty('file_id') &&
          Number.isInteger(parsedMetaData[key].file_id)
        ) {
          // If file_id exists, push it to the draftFileIds array
          draftFileIds.push({ asset_id: parsedMetaData[key].file_id });

          // Remove the object containing the file_id from the parsedMetaData
          delete parsedMetaData[key];
        }
      }
      const formData = new FormData();
      if (Object.keys(parsedMetaData).length !== 0) {
        if (files.length) {
          files.forEach(file => {
            formData.append(FILES, file.buffer, file.originalname);
          });
          formData.append(STATUS, ACTIVE_RECORD);
          formData.append(META_DATA, JSON.stringify(parsedMetaData));
          documentUpload = await uploadDocument({
            payload: { tenantKey, orgId, authorization, formData, rbacToken, roleId },
            moduleName,
            correlationId
          });
        }
      }
    }
    // Log the successful completion
    commonLoggerObj.message = END({
      moduleName,
      process: DOCUMENT_UPLOAD_HELPER,
      type
    });
    const successMessageObj = createLogMessageObj(commonLoggerObj);
    logger.info(successMessageObj);
    return [...documentUpload, ...draftFileIds];
  } catch (error) {
    const err = error;
    throw err;
  }
};
export const updateFileData = async reqObj => {
  /**
   * Function Name: updateFileData
   * Classification : Confidential
   * Params: data
   * Description: Helper function to update file data
   * Author: Aravind Sekar
   * Created: 03-04-2025
   */
  const { correlationId, moduleName, payload } = reqObj;
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: DOCUMENT_UPLOAD_HELPER,
    type,
    moduleName
  };
  const { tenantKey, orgId, authorization, rbacToken, roleId, updateMetaData } = payload;
  try {
    // Start the logs
    commonLoggerObj.message = START({
      moduleName,
      process: DOCUMENT_UPLOAD_HELPER,
      type
    });
    const messageObj = createLogMessageObj(commonLoggerObj, moduleName);
    logger.info(messageObj);
    // Perform the main operation
    const formData = new FormData();
    formData.append(STATUS, ACTIVE_RECORD);
    formData.append(UPDATE_META_DATA, updateMetaData);
    // Perform the main operation
    const { data } = await axios.patch(dmsDocumentUploadUrl, formData, {
      headers: {
        tenant_key: tenantKey,
        organization_id: orgId,
        rbac_token: rbacToken,
        Authorization: authorization,
        role_id: roleId
      }
    });
    // Log the successful completion
    commonLoggerObj.message = END({
      moduleName,
      process: DOCUMENT_UPLOAD_HELPER,
      type
    });
    const successMessageObj = createLogMessageObj(commonLoggerObj);
    logger.info(successMessageObj);
    return data;
  } catch (error) {
    const err = error;
    throw err;
  }
};

export const fetchFileDocument = async reqObj => {
  /**
   * Function Name: fetchFileDocument
   * Classification : Confidential
   * Params: data
   * Description: Helper function to fetch document
   * Author: Esakkiraja
   * Created: 07-05-2025
   */
  const { correlationId, moduleName, payload } = reqObj;

  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: FETCH_DOCUMENT_HELPER,
    type,
    moduleName
  };
  const { tenantKey, orgId, authorization, rbacToken, fileId, roleId } = payload;
  try {
    // Start the logs
    commonLoggerObj.message = START({
      moduleName,
      process: FETCH_DOCUMENT_HELPER,
      type
    });
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.info(messageObj);
    // Perform the main operation
    const bodyData = {
      file_ids: fileId
    };
    const { data } = await axios.post(dmsDocumentFetchUrl, bodyData, {
      headers: {
        tenant_key: tenantKey,
        organization_id: orgId,
        rbac_token: rbacToken,
        Authorization: authorization,
        role_id: roleId
      }
    });
    // Log the successful completion
    commonLoggerObj.message = END({
      moduleName,
      process: FETCH_DOCUMENT_HELPER,
      type
    });
    const successMessageObj = createLogMessageObj(commonLoggerObj);
    logger.info(successMessageObj);
    return data.data;
  } catch (error) {
    if (error.response?.status) {
      throw errorHelpers.setErrorObj(error.response.data.code, error.response.data.message);
    } else throw error;
  }
};
export const fetchDocumentVersion = async reqObj => {
  /**
   * Function Name: fetchDocumentVersion
   * Classification : Confidential
   * Params: reqObj
   * Description: Helper function to fetch document version details from DMS
   * Author: Esakkiraja
   * Created Date: 2025-06-18
   */
  const { correlationId, moduleName, payload } = reqObj;
  const commonLoggerObj = {
    uniqueId: correlationId,
    methodName: FETCH_DOCUMENT_VERSION_HELPER,
    type,
    moduleName
  };
  const { tenantKey, organizationId, authorization, rbacToken, roleId, versionId } = payload;
  try {
    // Start the logs
    commonLoggerObj.message = START({
      moduleName,
      process: FETCH_DOCUMENT_VERSION_HELPER,
      type
    });
    const messageObj = createLogMessageObj(commonLoggerObj);
    logger.info(messageObj);

    // Perform the main operation
    const { data } = await axios.get(`${dmsVersionFetchUrl}${versionId}`, {
      headers: {
        organization_id: organizationId,
        tenant_key: tenantKey,
        role_id: roleId,
        rbac_token: rbacToken,
        Authorization: authorization
      }
    });

    // Log the successful completion
    commonLoggerObj.message = END({
      moduleName,
      process: FETCH_DOCUMENT_VERSION_HELPER,
      type
    });
    const successMessageObj = createLogMessageObj(commonLoggerObj);
    logger.info(successMessageObj);
    return data;
  } catch (error) {
    if (error.response?.status) {
      throw errorHelpers.setErrorObj(error.response.data.code, error.response.data.message);
    } else throw error;
  }
};

export const checkFileName = async (metaDataFiles, filesToCheck) => {
  const matchedFiles = [];
  for (const bufferFile of filesToCheck) {
    const targetFileName = bufferFile.originalname;
    if (targetFileName in metaDataFiles) {
      matchedFiles.push(bufferFile);
    }
  }
  return matchedFiles;
};
