import BaseRepository from './base-repository.js';
import formTeamConstants from '../constants/form-team-constants.js';
import numbers from '../constants/number-constants.js';
import logger from '../loggers/common-loggers.js';
import loggerConstants from '../constants/logger-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import commonConstants from '../constants/common-constants.js';

/**
 *Classification : Confidential
 **/

const { REPOSITORY, TABLES, MODULE_NAME, MODELS, DUPLICATE_TEAM_DETAIL_PROCESS } =
  formTeamConstants;

const {
  MODULE_TYPE: { REPO },
  STATUS_SLUG: { ACTIVE_SLUG, INACTIVE_SLUG },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPDATE, UPSERT }
  },
  ORDER: { DESC }
} = commonConstants;

const {
  DECIMAL: { FLOAT_ONE },
  ZERO
} = numbers;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class FormTeamRepository extends BaseRepository {
  /**
   * Function Name: fetchAllTeams
   * Params: { prisma, payload, correlationId, moduleName }
   * Description: This method fetches all form team records based on the provided filters.
   * Author: Harsithiga
   * Created Date: 2025-11-12
   */
  async fetchAllTeams({ prisma, payload, correlationId, moduleName }) {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.FETCH_ALL,
      type: INFO,
      moduleName: moduleName
    };
    const messageObj = { process: REPOSITORY.FETCH_ALL, module: moduleName, type: REPO };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      const condition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const records = await this.fetchAllRecord({
        prisma,
        model: TABLES.TEAM,
        data: condition,
        orderBy: [{ id: DESC }],
        joins: {
          select: {
            id: true,
            fk_eqms_purchase_order_id: true,
            fk_eqms_status_lk_id: true,
            eqms_status_lk: {
              select: {
                slug: true,
                status_name: true
              }
            },
            eqms_purchase_order: {
              where: {
                eqms_status_lk: {
                  slug: ACTIVE_SLUG
                }
              },
              select: {
                po_number: true,
                po_date: true
              }
            }
          }
        },
        correlationId,
        moduleName
      });

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return records;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }

  /**
   * Function Name: fetchStatusRepository
   * Param: whereClause, moduleName, correlationId, prisma
   * Description: fetchStatusRepository to get status lk record by ref id
   * Author: Harsithiga B
   * Created: 23-09-2025
   * Classification: Confidential
   */
  async fetchStatusRepository({ prisma, payload, correlationId, moduleName }) {
    /**
     * Function Name: fetchStatusRepository
     * Param: whereClause, moduleName, correlationId, prisma
     * Description: fetchStatusRepository to get status lk record by ref id
     * Author: Harsithiga
     * Created: 11-11-2025
     * Classification: Confidential
     */
    const loggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.FETCH_STATUS,
      type: INFO,
      moduleName
    };
    const messageObj = { process: REPOSITORY.FETCH_STATUS, module: moduleName, type: REPO };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      const record = await this.fetchRecord({
        prisma,
        model: TABLES.STATUS_LK,
        data: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          ref_id: payload.statusId
        },
        correlationId,
        moduleName
      });

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return record;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }

  /**
   * Function Name: fetchTeamById
   * Param: { prisma, payload, correlationId, moduleName }
   * Description: fetchTeamById to get purchase team record by team id with all nested
   *              relations including purchase order, team details, part category,
   *              skill master and employee information
   * Author: Harsithiga B
   * Created: 2025-11-13
   * Classification: Confidential
   */
  async fetchTeamById({ prisma, payload, correlationId, moduleName }) {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.FETCH_BY_ID,
      type: INFO,
      moduleName: moduleName
    };
    const messageObj = { process: REPOSITORY.FETCH_BY_ID, module: moduleName, type: REPO };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      const { tenantKey, organizationId, purchaseOrderId } = payload;

      const condition = {
        fk_eqms_purchase_order_id: purchaseOrderId,
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: organizationId
      };

      const joins = {
        select: {
          id: true,
          fk_eqms_purchase_order_id: true,
          fk_eqms_status_lk_id: true,
          eqms_status_lk: {
            select: {
              slug: true,
              status_name: true
            }
          },
          eqms_purchase_order: {
            select: {
              id: true,
              po_number: true,
              po_date: true
            }
          },
          eqms_purchase_team_details: {
            select: {
              id: true,
              fk_eqms_part_category_id: true,
              fk_eqms_hr_skill_master_id: true,
              fk_eqms_organization_employee_id: true,
              responsibility: true,
              responsibility_description: true,
              fk_eqms_status_lk_id: true,
              eqms_part_category: {
                select: {
                  id: true,
                  part_category_name: true
                }
              },
              eqms_hr_skill_master: {
                select: {
                  id: true,
                  skill_name: true
                }
              },
              eqms_organization_employee: {
                select: {
                  id: true,
                  encrypted_employee_first_name: true,
                  encrypted_employee_last_name: true
                }
              }
            }
          }
        }
      };

      const records = await this.fetchAllRecord({
        prisma,
        model: TABLES.TEAM,
        data: condition,
        joins,
        correlationId,
        moduleName
      });

      const record = records && records.length > ZERO ? records[ZERO] : null;

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return record;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }

  /**
   * Function Name: findTeamByPurchaseOrderId
   * Params: { prisma, payload, correlationId, moduleName }
   * Description: Finds an existing team by purchase_order_id, tenant_key, and organization_id
   * Author: Jaswanth Kumar
   * Created Date: 2025-12-30
   */
  async findTeamByPurchaseOrderId(prisma, payload, correlationId, moduleName) {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.FETCH_BY_ID,
      type: INFO,
      moduleName
    };
    const messageObj = { process: FETCH, module: moduleName, type: REPO };

    try {
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));


      const record = await this.fetchRecord({
        prisma,
        model: TABLES.TEAM,
        data: {
          fk_eqms_purchase_order_id: payload.purchaseOrderId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        orderBy: [{ id: DESC }],
        correlationId,
        moduleName
      });

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      return record;
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }

  /**
   * Function Name: deleteTeamRepository
   * Params: payload, correlationId, db, moduleName
   * Description: This method soft deletes the form team and associated team details
   * author Harsithiga
   * created 11-11-2025
   * Classification: Confidential
   */
  async deleteTeamRepository(payload, correlationId, db, moduleName) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.DELETE_TEAM,
      type: INFO,
      moduleName
    };
    try {
      const messageObj = {
        process: UPDATE,
        module: moduleName,
        type: REPO
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const inactiveStatus = await this.fetchIdUsingSlug({
        prisma: db,
        model: MODELS.STATUS_LK_MODEL,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          slug: INACTIVE_SLUG
        },
        correlationId,
        moduleName
      });

      // Soft delete the team by setting status to INACTIVE
      const result = await this.updateRecord({
        prisma: db,
        model: TABLES.TEAM,
        data: {
          fk_eqms_status_lk_id: inactiveStatus?.ref_id,
          modified_date: payload.date,
          modified_by: payload.userId || null
        },
        condition: {
          id: payload.teamId,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId
        },
        modifiedBy: payload.userId,
        modifiedDate: payload.date,
        correlationId,
        moduleName
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Function Name: checkDuplicateTeamDetails
   * Params: { prisma, payload, teamId, correlationId, moduleName }
   * Description: This method checks for duplicate team details based on the combination of
   *              tenant_key, organization_id, purchase_order_part_detail_id,
   *              hr_skill_master_id, eqms_organization_employee_id.
   *              - If teamId exists (update scenario): checks duplicates against database table
   *              - If teamId doesn't exist (insert scenario): checks duplicates within the
   *              payload.teamDetails array itself
   *              For inserts, throws error if duplicate exists in payload. For updates,
   *              throws error if duplicate exists in database.
   * Author: Harsithiga B
   * Created Date: 2025-11-12
   */
  async checkDuplicateTeamDetails({ prisma, payload, teamId, correlationId, moduleName }) {
    const loggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.CHECK_DUPLICATE_DETAILS,
      type: INFO,
      moduleName
    };
    try {
      const messageObj = {
        process: DUPLICATE_TEAM_DETAIL_PROCESS.CHECK,
        module: moduleName,
        type: REPO
      };
      loggerObj.message = START(messageObj);
      logger.info(createLogMessageObj(loggerObj));

      const teamDetails = payload.teamDetails || [];
      if (teamDetails.length === ZERO) {
        loggerObj.message = END(messageObj);
        logger.info(createLogMessageObj(loggerObj));
        return;
      }

      // Duplicate validation is now done in service layer

      loggerObj.message = END(messageObj);
      logger.info(createLogMessageObj(loggerObj));
    } catch (error) {
      loggerObj.type = ERROR;
      loggerObj.message = error.message;
      logger.error(createLogMessageObj(loggerObj));
      throw error;
    }
  }

  /**
   * Function Name: checkSingleTeamDetailDuplicateForInsert
   * Params: { prisma, payload, teamDetail, correlationId, moduleName }
   * Description: Checks if a single team detail already exists in database for insert scenario
   * @author Dinesh
   * @created 2025-12-30
   * @classification Confidential
   */
  async checkSingleTeamDetailDuplicateForInsert({
    prisma,
    payload,
    teamDetail,
    correlationId,
    moduleName
  }) {
    const existingRecord = await this.fetchRecord({
      prisma,
      model: TABLES.TEAM_DETAILS,
      data: {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_part_category_id: teamDetail.partCategoryId,
        fk_eqms_hr_skill_master_id: +teamDetail.skillId,
        fk_eqms_organization_employee_id: +teamDetail.employeeId,
        // Check for duplicates only within the same purchase order
        eqms_purchase_team: {
          fk_eqms_purchase_order_id: payload.purchaseOrderId
        }
      },
      correlationId,
      moduleName
    });

    return existingRecord;
  }

  /**
   * Function Name: checkSingleTeamDetailDuplicateForUpdate
   * Params: { prisma, payload, teamDetail, teamId, correlationId, moduleName }
   * Description: Checks if a single team detail already exists in database for update scenario
   * @author Dinesh
   * @created 2025-12-30
   * @classification Confidential
   */
  async checkSingleTeamDetailDuplicateForUpdate({
    prisma,
    payload,
    teamDetail,
    teamId,
    correlationId,
    moduleName
  }) {
    const baseCondition = {
      eqms_tenant_key: payload.tenantKey,
      fk_eqms_organization_id: payload.organizationId,
      fk_eqms_part_category_id: teamDetail.partCategoryId,
      fk_eqms_hr_skill_master_id: +teamDetail.skillId,
      fk_eqms_organization_employee_id: +teamDetail.employeeId,
      fk_eqms_purchase_team_id: teamId
    };

    let duplicateRecord;
    if (teamDetail.teamDetailId) {
      // For updates, exclude the current record being updated
      // and check within the same team only
      duplicateRecord = await this.fetchRecord({
        prisma,
        model: TABLES.TEAM_DETAILS,
        data: {
          ...baseCondition,
          id: { not: +teamDetail.teamDetailId }
        },
        correlationId,
        moduleName
      });
    } else {
      // For new details being added during update,
      // check within the same team only
      duplicateRecord = await this.fetchRecord({
        prisma,
        model: TABLES.TEAM_DETAILS,
        data: baseCondition,
        correlationId,
        moduleName
      });
    }

    return duplicateRecord;
  }

  /**
   * Function Name: prepareTeamDetailsPayloads
   * Params: { teamDetails, payload, teamId }
   * Description: Segregates team details into update and insert payloads
   *              based on presence of teamDetailId.
   *              Now uses part_category_id directly.
   * @author Aravind Sekar
   * @created 2025-10-15
   * @classification Confidential
   */
  prepareTeamDetailsPayloads({ teamDetails, payload, teamId }) {
    const updatePayload = [];
    const insertPayload = [];

    for (const detail of teamDetails) {
      const baseData = {
        fk_eqms_part_category_id: detail.partCategoryId,
        fk_eqms_hr_skill_master_id: +detail.skillId,
        fk_eqms_organization_employee_id: +detail.employeeId,
        responsibility: detail.responsibility,
        responsibility_description: detail.responsibilityDescription,
        fk_eqms_status_lk_id: detail.status
      };

      if (detail.teamDetailId) {
        updatePayload.push({
          data: {
            ...baseData,
            modified_by: +payload.userId,
            modified_date: new Date()
          },
          condition: {
            id: +detail.teamDetailId,
            eqms_tenant_key: +payload.tenantKey,
            fk_eqms_organization_id: +payload.organizationId
          }
        });
        continue;
      }

      insertPayload.push({
        ...baseData,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId,
        fk_eqms_purchase_team_id: teamId,
        created_by: payload.userId,
        created_date: new Date()
      });
    }

    return { updatePayload, insertPayload };
  }
  /**
   * Function Name: upsertFormTeamRepository
   * Params: payload, moduleName, correlationId, db
   * Description: This method upserts form team based on purchase_order_id
   *              and manages team details mappings
   * Author: Harsithiga B
   * Updated Date: 2025-11-13
   */
  async upsertFormTeamRepository(payload, teamId, moduleName, correlationId, db) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: REPOSITORY.UPSERT_TEAM,
      type: INFO,
      moduleName
    };
    try {
      const messageObj = { process: UPSERT, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const teamDetails = payload.teamDetails ?? [];
      const hasTeamDetails = teamDetails.length > ZERO;
      let result;

      // Duplicate checking is now done in service layer
      if (teamId) {
        // Update existing team
        result = await this.updateRecord({
          prisma: db,
          model: TABLES.TEAM,
          data: {
            fk_eqms_purchase_order_id: payload.purchaseOrderId,
            modified_date: new Date(),
            modified_by: payload.userId,
            fk_eqms_status_lk_id: payload.statusId
          },
          condition: {
            id: teamId,
            eqms_tenant_key: payload.tenantKey,
            fk_eqms_organization_id: payload.organizationId
          },
          modifiedBy: payload.userId,
          modifiedDate: new Date(),
          correlationId,
          moduleName
        });
      } else {
        // Create new team
        result = await this.createRecord({
          prisma: db,
          model: TABLES.TEAM,
          data: [
            {
              eqms_tenant_key: payload.tenantKey,
              fk_eqms_organization_id: payload.organizationId,
              fk_eqms_purchase_order_id: payload.purchaseOrderId,
              fk_eqms_status_lk_id: payload.statusId,
              created_by: payload.userId,
              created_date: new Date()
            }
          ],
          correlationId,
          moduleName: MODULE_NAME
        });
        // Get the team ID from new insert
        teamId = result[ZERO]?.id;
      }

      if (!teamId || !hasTeamDetails) {
        commonLoggerObj.message = END(messageObj);
        const endLog = createLogMessageObj(commonLoggerObj);
        logger.info(endLog);
        return result;
      }

      const { updatePayload, insertPayload } = this.prepareTeamDetailsPayloads({
        teamDetails,
        payload,
        teamId
      });

      if (updatePayload.length > ZERO) {
        await this.iterativeMultiRecordsUpdateWithTransaction({
          prisma: db,
          model: TABLES.TEAM_DETAILS,
          payload: updatePayload,
          modifiedBy: payload.userId,
          modifiedDate: payload.date,
          correlationId,
          moduleName: MODULE_NAME
        });
      }

      if (insertPayload.length > ZERO) {
        await this.createRecord({
          prisma: db,
          model: TABLES.TEAM_DETAILS,
          data: insertPayload,
          latestVersion: FLOAT_ONE,
          correlationId,
          moduleName: MODULE_NAME
        });
      }

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return result;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      commonLoggerObj.message = error.message;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new FormTeamRepository();
