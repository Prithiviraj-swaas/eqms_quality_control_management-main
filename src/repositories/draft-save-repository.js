import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import draftSaveConstants from '../constants/draft-save-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import baseRepository from './base-repository.js';
const {
  MODULE_NAME,
  REPO_NAMES: {
    UPSERT_DRAFT_SAVE_DRAFT,
    FETCH_CONTEXT_TYPE_BY_CONTEXT_SLUG,
    FETCH_FORM_ID_BY_MENU_ID,
    DELETE_DRAFT_DOCUMENTS,
    INSERT_DRAFT_DOCUMENTS,
    FIND_DRAFT_DATA_BY_CONTEXT,
    DELETE_DRAFT_DATA_BY_CONTEXT
  },
  MODELS: { FORM_DRAFTS, CONTEXT_TYPES, FORM_MENU_MAPPING, DRAFT_SUPPORTING_DOCUMENTS }
} = draftSaveConstants;

const {
  MODULE_TYPE: { REPO },
  SUB_MODULE: {
    COMMON_PROCESS: { UPSERT, DELETE, INSERT, UPDATE, FETCH }
  },
  STATUS_VALUE: { ACTIVE },
  INDEXES: { ZERO },
  ORDER: { DESC }
} = commonConstants;

const { INFO } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class DraftSaveRepository extends baseRepository {
  /**
   * Function Name: upsertStorageRecord
   * Params: payload, masterFileId, latestVersion, correlationId, db
   * Description: This method handles the add or edit draft form data
   * to the eqms_form_drafts table in the db.
   * Author: Dinesh
   * Created Date: 2025-07-30
   */
  upsertDraftForm = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_DRAFT_SAVE_DRAFT,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const {
        tenantKey,
        organizationId,
        contextInstanceId,
        formId,
        createdBy,
        draftData,
        contextTypeId
      } = payload;

      const draftsWhereCondition = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_form_id: formId,
        fk_eqms_user_id: createdBy,
        fk_eqms_context_types_id: contextTypeId,
        context_instance_id: contextInstanceId,
        status: ACTIVE
      };

      const existingDraftData = await this.fetchRecord({
        prisma: db,
        model: FORM_DRAFTS,
        data: draftsWhereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      const formDraftData = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_form_id: formId,
        fk_eqms_user_id: createdBy,
        fk_eqms_context_types_id: contextTypeId,
        context_instance_id: contextInstanceId,
        draft_data: draftData,
        status: ACTIVE
      };

      let result;
      if (existingDraftData) {
        // Update existing draft data record
        result = await this.updateMainTableRecord({
          prisma: db,
          model: FORM_DRAFTS,
          data: formDraftData,
          condition: { id: existingDraftData.id },
          modifiedBy: payload.createdBy,
          modifiedDate: payload.date,
          correlationId,
          moduleName: MODULE_NAME
        });
      } else {
        // Create new draft data record
        formDraftData.status = ACTIVE;
        formDraftData.created_date = payload.date;
        formDraftData.created_by = payload.createdBy;

        result = await this.createMainTableRecord({
          prisma: db,
          model: FORM_DRAFTS,
          data: [formDraftData],
          correlationId,
          moduleName: MODULE_NAME
        });

        // Append the created id to file upload
        payload.insertedId = result[ZERO].id;
        if (payload.documentUpload) {
          // Insert the file data to the supporting files table
          await this.insertDraftDocuments(payload, correlationId, db);
        }
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
  fetchContextTypeId = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_CONTEXT_TYPE_BY_CONTEXT_SLUG,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const contextTypeWhereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        context_name: payload.contextType,
        status: ACTIVE
      };

      const contextTypeData = await this.fetchRecord({
        prisma: db,
        model: CONTEXT_TYPES,
        data: contextTypeWhereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return contextTypeData?.ref_id;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
  fetchFormIdByMenuId = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_FORM_ID_BY_MENU_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const formIdWhereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_menu_lk_id: payload.menuId,
        status: ACTIVE
      };

      const formMenuMappingData = await this.fetchRecord({
        prisma: db,
        model: FORM_MENU_MAPPING,
        data: formIdWhereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return formMenuMappingData?.fk_eqms_form_id;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
  deleteDraftDocuments = async (payload, correlationId, db) => {
    /**
     * Function Name: deleteDraftDocuments
     * Params: payload, correlationId, db
     * Description: This method deletes the draft documents in the database
     *             based on the provided payload and correlation ID.
     * Author: Dinesh
     * Created Date: 30-07-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_DRAFT_DOCUMENTS,
      type: INFO
    };
    try {
      const messageObj = { process: DELETE, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const { tenantKey, organizationId, deleteFiles } = payload;
      const updateDocumentDTO = {
        status: ZERO
      };
      const where = {
        eqms_tenant_key: +tenantKey,
        fk_eqms_organization_id: +organizationId,
        fk_eqms_file_id: {
          in: deleteFiles
        }
      };

      await this.updateMainTableRecord({
        prisma: db,
        model: DRAFT_SUPPORTING_DOCUMENTS,
        data: updateDocumentDTO,
        condition: where,
        modifiedBy: payload.createdBy,
        modifiedDate: payload.date,
        correlationId,
        module_name: MODULE_NAME
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
    } catch (error) {
      const err = error;
      throw err;
    }
  };
  async insertDraftDocuments(payload, correlationId, db) {
    /**
     * Function Name: insertDraftDocuments
     * Params: payload, correlationId, db
     * Description: This method insert the draft documents in the database
     *             based on the provided payload and correlation ID.
     * Author: Dinesh
     * Created Date: 30-07-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT_DRAFT_DOCUMENTS,
      type: INFO
    };
    try {
      const messageObj = { process: INSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const insertPayload = payload.documentUpload?.map(item => {
        return {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          status: ACTIVE,
          created_by: payload.createdBy,
          created_date: payload.date,
          fk_eqms_file_id: item.asset_id,
          fk_eqms_form_drafts_id: payload.insertedId
        };
      });

      await this.createMainTableRecord({
        prisma: db,
        model: DRAFT_SUPPORTING_DOCUMENTS,
        data: insertPayload,
        correlationId,
        moduleName: MODULE_NAME
      });
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async createMainTableRecord({ prisma, model, data, correlationId, moduleName }) {
    /**
     * Function Name: createMainTableRecord
     * Param: prisma, model, data
     * Description: this function is used to insert records into the main-table
     * Author: Dinesh
     * Created: 30-07-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: INSERT,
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
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async updateMainTableRecord({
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
     * Function Name: updateMainTableRecord
     * Param: prisma, model, data, condition, modifiedBy,modifiedDate
     * Description: this function is used to update the record in the main table
     * Author: Dinesh
     * Created: 30-07-2025
     */
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPDATE,
      type: INFO,
      module: moduleName
    };
    try {
      const messageObj = { process: UPDATE, module: moduleName, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const response = await prisma.$transaction(async db => {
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

        return result;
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

  /**
   * Function Name: findDraftDataByContext
   * Params: payload, correlationId, db
   * Description: This method finds draft data based on
   * context_instance_id, context_type, user_id, and form_id.
   * Author: Dinesh
   * Created Date: 2025-08-19
   */
  findDraftDataByContext = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_DRAFT_DATA_BY_CONTEXT,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { tenantKey, organizationId, contextInstanceId, userId } = payload;

      const formId = await this.fetchFormIdByMenuId(payload, correlationId, db);
      const contextTypeId = await this.fetchContextTypeId(payload, correlationId, db);
      const draftWhereCondition = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_form_id: formId,
        fk_eqms_user_id: userId,
        fk_eqms_context_types_id: contextTypeId,
        context_instance_id: contextInstanceId,
        status: ACTIVE
      };

      const draftData = await this.fetchRecord({
        prisma: db,
        model: FORM_DRAFTS,
        data: draftWhereCondition,
        correlationId,
        moduleName: MODULE_NAME,
        orderBy: { id: DESC }
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return draftData;
    } catch (error) {
      const err = error;
      throw err;
    }
  };

  /**
   * Function Name: deleteDraftDataByContext
   * Params: payload, correlationId, db
   * Description: This method deletes draft data
   * based on context_instance_id, context_type, user_id, and form_id.
   * Author: Dinesh
   * Created Date: 2025-01-27
   */
  deleteDraftDataByContext = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_DRAFT_DATA_BY_CONTEXT,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = { process: DELETE, module: MODULE_NAME, type: REPO };
      const startLog = createLogMessageObj(commonLoggerObj);
      commonLoggerObj.message = START(messageObj);
      logger.info(startLog);

      const { tenantKey, organizationId, contextInstanceId, userId } = payload;
      const contextTypeId = await this.fetchContextTypeId(payload, correlationId, db);

      const formId = await this.fetchFormIdByMenuId(payload, correlationId, db);

      const draftWhereCondition = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId,
        fk_eqms_form_id: formId,
        fk_eqms_user_id: userId,
        fk_eqms_context_types_id: contextTypeId,
        context_instance_id: contextInstanceId,
        status: ACTIVE
      };

      // First, delete any supporting documents
      const draft = await this.fetchRecord({
        prisma: db,
        model: FORM_DRAFTS,
        data: draftWhereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });

      let result;
      if (draft?.id) {
        await this.baseDataAccessLayer.mainTableDelete({
          prisma: db,
          model: DRAFT_SUPPORTING_DOCUMENTS,
          condition: {
            eqms_tenant_key: draft?.eqms_tenant_key,
            fk_eqms_organization_id: draft?.fk_eqms_organization_id,
            fk_eqms_form_drafts_id: draft?.id
          },
          correlationId,
          moduleName: MODULE_NAME
        });
        // Then delete the main draft record
        result = await this.baseDataAccessLayer.mainTableDelete({
          prisma: db,
          model: FORM_DRAFTS,
          condition: draftWhereCondition,
          correlationId,
          moduleName: MODULE_NAME
        });
      }
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return result;
    } catch (error) {
      const err = error;
      throw err;
    }
  };
}

export default new DraftSaveRepository();
