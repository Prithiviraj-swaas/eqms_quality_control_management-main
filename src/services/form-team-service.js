import formTeamRepository from '../repositories/form-team-repository.js';
import formTeamConstants from '../constants/form-team-constants.js';
import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import numbers from '../constants/number-constants.js';
import errorHelper from '../helpers/error-helpers.js';
import { FormTeamResponseDTO } from '../DTOs/form-team-dto.js';
import { decryptData } from '../utils/encryption.js';
import { fetchSecrets } from '../helpers/fetch-secrets-by-lambda.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

/**
 *Classification : Confidential
 **/
const { SERVICE_NAME, MODULE_NAME, ERROR_MESSAGES, HTTP_ERRORS } = formTeamConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const { ZERO } = numbers;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPDATE, UPSERT }
  },
  CACHE: { CACHE_PREFIX },
  LAMBDA_CONFIG: { KMS_KEY_SUFFIX, DEK_KEY, TENANT_APP, TENANT_KEY }
} = commonConstants;

class FormTeamService {
  /**
   * Function Name: fetchAllFormTeamsService
   * Params: payload, correlationId, db, moduleName
   * Description: This method fetches all form team records.
   * Author: Harsithiga
   * Created Date: 11-11-2025
   */
  fetchAllFormTeamsService = async (payload, correlationId, db, moduleName) => {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: SERVICE_NAME.FETCH_ALL,
      type: INFO,
      moduleName
    };

    const messageObj = {
      process: FETCH,
      module: moduleName,
      type: SERVICE
    };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      const requestPayload = {
        tenantKey: payload.tenantKey,
        organizationId: payload.organizationId,
        status: payload.status
      };

      const records = await formTeamRepository.fetchAllTeams({
        prisma: db,
        payload: requestPayload,
        correlationId,
        moduleName
      });

      const response = FormTeamResponseDTO.getListResponse(records);

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return response;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  };

  async getEncryptionKey(tenantKey, correlationId, moduleName) {
    /*
     * Helper function to get the tenant's encryption key
     * @param tenantKey - The tenant key
     * @param correlationId - The correlation ID for tracking
     * @param moduleName - The module name
     * @returns {Promise<Object>} Object containing encryption key and logger payload
     * @since 17-10-2025
     */
    const cacheKey = `${CACHE_PREFIX}${tenantKey}${KMS_KEY_SUFFIX}`;
    const loggerPayload = { uniqueId: correlationId, moduleName, methodType: SERVICE };
    const { decryptedData: encryptionKey } = await fetchSecrets(
      loggerPayload,
      tenantKey,
      cacheKey,
      DEK_KEY,
      TENANT_APP,
      TENANT_KEY
    );
    return { encryptionKey, loggerPayload };
  }

  /**
   * Function Name: decryptEmployeeNames
   * Params: { response, encryptionKey, loggerPayload }
   * Description: Decrypts employee first name and last name from team details response
   * Author: Dinesh
   * Created Date: 2025-12-30
   * Classification: Confidential
   */
  async decryptEmployeeNames({ response, encryptionKey, loggerPayload }) {
    if (response && response.length > ZERO && response[ZERO]?.purchase_team_details) {
      for (const detail of response[ZERO].purchase_team_details) {
        if (detail.employee_first_name) {
          detail.employee_first_name = await decryptData(
            detail.employee_first_name,
            encryptionKey,
            loggerPayload
          );
        }
        if (detail.employee_last_name) {
          detail.employee_last_name = await decryptData(
            detail.employee_last_name,
            encryptionKey,
            loggerPayload
          );
        }
      }
    }
  }

  /**
   * Function Name: fetchFormTeamByIdService
   * Params: payload, correlationId, db, moduleName
   * Description: This method fetches a form team by ID and decrypts sensitive employee data.
   * Author: Harsithiga B
   * Created Date: 13-11-2025
   */
  async fetchFormTeamByIdService(payload, correlationId, db, moduleName = MODULE_NAME) {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: SERVICE_NAME.FETCH_BY_ID,
      type: INFO,
      moduleName
    };
    const messageObj = { process: FETCH, module: moduleName, type: SERVICE };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      // Check for draft data for this specific context instance using purchase_order_id
      const draftData = await this.checkDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.FORM_TEAM,
        menuSlugConstants.CONTEXT_TYPES.PURCHASE_ORDER,
        payload?.purchaseOrderId
      );

      if (draftData) {
        loggerObj.message = END({ process: FETCH, module: moduleName, type: SERVICE });
        logger.info(createLogMessageObj(loggerObj));
        return draftData;
      }

      const { encryptionKey, loggerPayload } = await this.getEncryptionKey(
        payload.tenantKey,
        correlationId,
        moduleName
      );

      const record = await formTeamRepository.fetchTeamById({
        prisma: db,
        payload,
        correlationId,
        moduleName
      });

      const response = FormTeamResponseDTO.getDetailResponse(record);

      // Decrypt employee first name and last name
      await this.decryptEmployeeNames({ response, encryptionKey, loggerPayload });

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return response;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }

  /**
   * Function Name: deleteFormTeamService
   * Params: payload, correlationId, db, moduleName
   * Description: This method calls the repository to delete (soft delete) a form team record.
   * author Harsithiga
   * created 11-11-2025
   * Classification: Confidential
   */
  async deleteFormTeamService(payload, correlationId, db, moduleName = MODULE_NAME) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: SERVICE_NAME.DELETE,
      type: INFO,
      moduleName
    };
    try {
      const messageObj = { process: UPDATE, module: moduleName, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const response = await formTeamRepository.deleteTeamRepository(
        payload,
        correlationId,
        db,
        moduleName
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Function Name: validatePayloadDuplicates
   * Params: { teamDetails }
   * Description: Validates team details for duplicates within the payload array
   * Author: Dinesh
   * Created Date: 2025-12-30
   * Classification: Confidential
   */
  validatePayloadDuplicates({ teamDetails }) {
    const seenCombinations = new Set();
    for (const detail of teamDetails) {
      // Use pipe delimiter to prevent key collisions (e.g., '1_2_3' vs '1_23')
      const combinationKey = `${detail.partCategoryId}|${detail.skillId}|${detail.employeeId}`;
      if (seenCombinations.has(combinationKey)) {
        throw errorHelper.setErrorObj(HTTP_ERRORS.CONFLICT, ERROR_MESSAGES.DUPLICATE_TEAM_DETAIL);
      }
      seenCombinations.add(combinationKey);
    }
  }

  /**
   * Function Name: checkDatabaseDuplicates
   * Params: { teamDetails, payload, teamId, db, correlationId, moduleName }
   * Description: Checks team details against database for duplicates
   * Author: Dinesh
   * Created Date: 2025-12-30
   * Classification: Confidential
   */
  async checkDatabaseDuplicates({ teamDetails, payload, teamId, db, correlationId, moduleName }) {
    const isUpdateScenario = teamId !== null && teamId !== undefined;

    for (const detail of teamDetails) {
      const duplicateRecord = isUpdateScenario
        ? await formTeamRepository.checkSingleTeamDetailDuplicateForUpdate({
          prisma: db,
          payload,
          teamDetail: detail,
          teamId,
          correlationId,
          moduleName
        })
        : await formTeamRepository.checkSingleTeamDetailDuplicateForInsert({
          prisma: db,
          payload,
          teamDetail: detail,
          correlationId,
          moduleName
        });

      if (duplicateRecord) {
        throw errorHelper.setErrorObj(HTTP_ERRORS.CONFLICT, ERROR_MESSAGES.DUPLICATE_TEAM_DETAIL);
      }
    }
  }

  /**
   * Function Name: validateTeamDetailsDuplicates
   * Params: { teamDetails, payload, teamId, db, correlationId, moduleName }
   * Description: Validates team details for duplicates both within payload array
   *              and against existing database records (business logic)
   * Author: Dinesh
   * Created Date: 2025-12-30
   * Classification: Confidential
   */
  async validateTeamDetailsDuplicates({
    teamDetails,
    payload,
    teamId,
    db,
    correlationId,
    moduleName
  }) {
    if (teamDetails.length === ZERO) {
      return;
    }

    // Check for duplicates within payload array (business rule validation)
    this.validatePayloadDuplicates({ teamDetails });

    // Check against database for each detail
    await this.checkDatabaseDuplicates({
      teamDetails,
      payload,
      teamId,
      db,
      correlationId,
      moduleName
    });
  }

  /**
   * Function Name: upsertFormTeamService
   * Params: payload, moduleName, correlationId, db
   * Description: This method acts as a service layer to upsert form team
   * Author: Harsithiga B
   * Created Date: 2025-11-12
   * Updated Date: 2025-12-30
   */
  async upsertFormTeamService(payload, moduleName, correlationId, db) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: SERVICE_NAME.UPSERT,
      type: INFO,
      moduleName
    };
    try {
      //------logger start--------//
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const teamDetails = payload.teamDetails ?? [];
      const hasTeamDetails = teamDetails.length > ZERO;
      let teamId = null;
      let contextInstanceId = payload.purchaseOrderId;

      // Validate duplicates in service layer (business logic)
      // Note: teamId will be determined by repository based on purchase_order_id
      if (hasTeamDetails) {
        // First, find if team exists to get teamId for duplicate validation
        const existingTeam = await formTeamRepository.findTeamByPurchaseOrderId(
          db,
          payload,
          correlationId,
          moduleName
        );
        teamId = existingTeam?.id || null;

        if(!teamId){
          contextInstanceId = null;
        }

        await this.validateTeamDetailsDuplicates({
          teamDetails,
          payload,
          teamId,
          db,
          correlationId,
          moduleName
        });
      }

      const response = await formTeamRepository.upsertFormTeamRepository(
        payload,
        teamId,
        moduleName,
        correlationId,
        db
      );

      // Clear any draft data for this context using purchase_order_id
      await this.clearDraftData(
        payload,
        correlationId,
        db,
        menuSlugConstants.MENU_SLUG.FORM_TEAM,
        menuSlugConstants.CONTEXT_TYPES.PURCHASE_ORDER,
        contextInstanceId
      );

      //------logger end--------//
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      //------logger error--------//
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new (withDraftManagement(FormTeamService))();