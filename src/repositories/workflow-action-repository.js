import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import workflowActionConstants from '../constants/workflow-action-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import baseRepository from './base-repository.js';
import {
  WorkflowActionResponseDTO,
  MenuResponseDTO,
  FormTemplateResponseDTO,
  ProjectInstanceResponseDTO,
  RoleResponseDTO
} from '../DTOs/workflow-action-dto.js';
import numbers from '../constants/number-constants.js';

const {
  MODULE_NAME,
  SUB_MODULES: { WORKFLOW_ACTION },
  REPO_NAMES: {
    CREATE_INSTANCE_REPOSITORY,
    FETCH_OWNER_BY_FORM_ID,
    FIND_FORM_BY_MENU,
    FIND_TEMPLATE_ID_BY_FORM_ID,
    FIND_PROJECT_INSTANCE_BY_PROJECT_ID,
    FETCH_MODULE_BY_SLUG,
    INSERT_MODULE_CONTEXT,
    FIND_FORM_ID_BY_MENU_ID,
    FIND_USER_DEPARTMENT,
    FIND_DEPARTMENT_HEAD_ROLE,
    CHECK_FORM_ENABLED_BY_CONFIG,
    FIND_DEVIATION_NOTE_EXISTS,
    FETCH_FORM_OWNER_BY_FORM_ID_AND_UNIQUE_ID
  },
  PROCESS: { CREATE, FETCH },
  MODELS: {
    FORM_MENU_MAPPING,
    DOCUMENT_TEMPLATE_FORM_MAPPING,
    OBJECT,
    PROJECT_HEADER,
    MODULE,
    OBJECT_CONTEXT,
    OBJECT_PROJECT_INSTANCE,
    USER,
    EQMS_ROLES_LK,
    EQMS_MENU_INSTANCE,
    INCOMING_INSPECTION_DEVIATION_NOTE_MODEL,
    CONTEXT_TYPES
  },
  CHOSEN_TYPE,
  DATABASE_FIELDS,
  ERROR_MESSAGES,
  FORM_ENTITY_TYPE,
  MODULE_ENTITY_TYPE
} = workflowActionConstants;
const {
  MODULE_TYPE: { REPO },
  DB_CONSTANT: { DESC, BASE_VERSION },
  STATUS_VALUE: { ACTIVE }
} = commonConstants;
const { INFO, ERROR } = loggerConstants;
const { START, END } = loggerMessages.INFO;

class WorkflowActionRepository extends baseRepository {
  /**
   * Function Name: findProjectInstanceIdByProjectId
   * Classification : Confidential
   * Params: correlationId, prisma, payload
   * Description: This method fetches project instance(s) for a given contextType (slug),
   *              role, department, tenant_key, org_id using a single join query.
   * Author: Aravind Sekar
   * Created Date: 2025-08-08
   */
  async findProjectInstanceIdByProjectId(correlationId, prisma, payload) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FIND_PROJECT_INSTANCE_BY_PROJECT_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const { projectId, tenantKey, orgId } = payload;
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: WORKFLOW_ACTION,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const response = await this.fetchAllRecord({
      correlationId,
      data: {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: orgId,
        fk_eqms_project_id: projectId,
        status: ACTIVE
      },
      model: PROJECT_HEADER,
      moduleName: WORKFLOW_ACTION,
      prisma
    });
    const responseDto = ProjectInstanceResponseDTO.projectInstance(response);
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: WORKFLOW_ACTION,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return responseDto;
  }
  /**
   * Function Name: fetchProjectInstanceRepository
   * Classification : Confidential
   * Params: payload, correlationId, db
   * Description: This method fetches project instance(s) for a given contextType (slug),
   *              role, department, tenant_key, org_id using a single join query.
   * Author: Aravind Sekar
   * Created Date: 2025-09-09
   */
  fetchProjectInstanceRepository = async (payload, correlationId, db) => {
    const methodName = CREATE_INSTANCE_REPOSITORY;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };
    // Logger start
    const messageObj = { process: CREATE, module: MODULE_NAME, type: REPO };
    commonLoggerObj.message = START(messageObj);
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);
    const projectInstances = await this.fetchAllRecord({
      correlationId,
      moduleName: MODULE_NAME,
      data: {
        eqms_context_types: {
          context_slug: payload.contextType,
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.orgId || payload.organizationId
        },
        eqms_object: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.orgId || payload.organizationId,
          object_type: 'module'
        },
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.orgId || payload.organizationId,
        context_instance_id: payload.contextId,
        status: ACTIVE
      },
      model: OBJECT_CONTEXT,
      prisma: db,
      orderBy: {
        id: DESC
      },
      joins: {
        select: {
          eqms_object: {
            select: {
              id: true,
              eqms_object_project_instance: {
                select: {
                  id: true,
                  fk_eqms_project_instance_id: true
                }
              }
            }
          }
        }
      }
    });
    // Logger end
    commonLoggerObj.message = END(messageObj);
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);
    return WorkflowActionResponseDTO.workflowActionResponseDto(projectInstances);
  };
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to async
   * Created Date: 2025-09-09
   * Author: Aravind Sekar
   */
  async findFormIdByMenuId(correlationId, prisma, reqObj) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FIND_FORM_BY_MENU,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const { menuId, tenantKey, orgId } = reqObj;
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: FIND_FORM_BY_MENU,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const response = await this.fetchRecord({
      correlationId,
      data: {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: orgId,
        fk_eqms_menu_lk_id: menuId,
        status: ACTIVE
      },
      model: FORM_MENU_MAPPING,
      moduleName: FIND_FORM_BY_MENU,
      prisma
    });
    const responseDto = MenuResponseDTO.menuResponseDto(response);
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: FIND_FORM_BY_MENU,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return responseDto;
  }
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to async
   * Created Date: 2025-09-09
   * Author: Aravind Sekar
   */
  async findTemplateIdByFormId(correlationId, prisma, payload) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FIND_TEMPLATE_ID_BY_FORM_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const { formId, tenantKey, orgId } = payload;
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: FIND_TEMPLATE_ID_BY_FORM_ID,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const response = await this.fetchAllRecord({
      correlationId,
      data: {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: orgId,
        fk_eqms_form_id: formId,
        status: ACTIVE
      },
      model: DOCUMENT_TEMPLATE_FORM_MAPPING,
      moduleName: FIND_TEMPLATE_ID_BY_FORM_ID,
      prisma,
      joins: {
        select: {
          id: true,
          fk_eqms_document_template_id: true,
          fk_eqms_form_id: true,
          eqms_document_template: {
            select: {
              document_template_name: true,
              eqms_document_template_type_lk: {
                select: { document_template_type: true }
              }
            }
          }
        }
      }
    });
    const responseDto = FormTemplateResponseDTO.formTemplateResponseDto(response);
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: FIND_TEMPLATE_ID_BY_FORM_ID,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return responseDto;
  }
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to async
   * Created Date: 2025-09-09
   * Author: Aravind Sekar
   */
  async fetchOwnerIdByFormId(payload, correlationId, prisma) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FETCH_OWNER_BY_FORM_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const { tenantKey, orgId, projectId, formId, contextType } = payload;
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: FETCH_OWNER_BY_FORM_ID,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const whereCondition = {
      eqms_tenant_key: tenantKey,
      fk_eqms_organization_id: orgId,
      status: ACTIVE,
      entity_id: formId,
      eqms_object_context: {
        some: {
          context_instance_id: projectId,
          eqms_tenant_key: tenantKey,
          fk_eqms_organization_id: orgId,
          status: ACTIVE,
          eqms_context_types: {
            context_name: CHOSEN_TYPE[contextType]
          }
        }
      }
    };
    const [contextObjectDetails] = await this.fetchAllRecord({
      correlationId,
      data: whereCondition,
      model: OBJECT,
      moduleName: FETCH_OWNER_BY_FORM_ID,
      prisma,
      select: {
        fk_eqms_owner_id: true
      }
    });
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: FETCH_OWNER_BY_FORM_ID,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return contextObjectDetails?.fk_eqms_owner_id;
  }

  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to insert module object
   * Created Date: 2025-09-10
   * Author: Aravind Sekar
   */
  async insertModuleContext(payload, correlationId, db) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: INSERT_MODULE_CONTEXT,
      type: INFO,
      moduleName: MODULE_NAME
    };
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: INSERT_MODULE_CONTEXT,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const { tenantKey, orgId, projectInstanceId, objectId, userId } = payload;
    const insertPayload = {
      eqms_tenant_key: tenantKey,
      fk_eqms_organization_id: orgId,
      fk_eqms_project_instance_id: projectInstanceId,
      fk_eqms_object_id: objectId,
      created_by: userId,
      status: ACTIVE,
      created_date: new Date()
    };
    const objectResult = await this.createRecord({
      prisma: db,
      model: OBJECT_PROJECT_INSTANCE,
      data: insertPayload,
      latestVersion: BASE_VERSION,
      correlationId,
      moduleName: MODULE_NAME
    });
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: INSERT_MODULE_CONTEXT,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return objectResult;
  }
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to fetch module id
   * Created Date: 2025-09-10
   * Author: Aravind Sekar
   */
  async fetchModuleBySlug(payload, db, correlationId) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FETCH_MODULE_BY_SLUG,
      type: INFO,
      moduleName: MODULE_NAME
    };
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: FETCH_MODULE_BY_SLUG,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const module = await this.fetchRecord({
      prisma: db,
      model: MODULE,
      data: payload,
      orderBy: {
        ref_id: DESC
      },
      correlationId,
      moduleName: MODULE_NAME
    });
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: FETCH_MODULE_BY_SLUG,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return module.ref_id;
  }
  async findFormTypeByMenuId(correlationId, prisma, payload) {
    // logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FIND_FORM_ID_BY_MENU_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    const { menuId, tenantKey, orgId } = payload;
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: WORKFLOW_ACTION,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    try {
      const responseArr = await this.fetchAllRecord({
        correlationId,
        data: {
          eqms_tenant_key: tenantKey,
          fk_eqms_organization_id: orgId,
          fk_eqms_menu_lk_id: menuId,
          status: ACTIVE
        },
        model: FORM_MENU_MAPPING,
        moduleName: WORKFLOW_ACTION,
        prisma,
        joins: {
          select: {
            eqms_form: { select: { fk_eqms_form_type_lk_id: true } }
          }
        }
      });
      return responseArr ? responseArr[numbers.ZERO]?.eqms_form?.fk_eqms_form_type_lk_id : null;
    } catch (error) {
      commonInfoObj.type = ERROR;
      const errLog = createLogMessageObj(commonInfoObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Function Name: checkObjectsExist
   * Classification : Confidential
   * Description: Repository function to check if objects exist for given entity IDs and context
   * Created Date: 18-09-2025
   * Author: Aravind Sekar
   */
  async checkObjectsExist(payload, correlationId, prisma) {
    const methodName = workflowActionConstants.SERVICE_NAMES.CHECK_OBJECTS_EXIST;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Logger start
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: REPO
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { entityIds, contextType, contextId, tenantKey, orgId } = payload;

      // Query eqms_object_context table to check for objects
      const whereCondition = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: orgId,
        eqms_object: {
          entity_id: {
            in: entityIds
          }
        },
        eqms_context_types: {
          context_slug: contextType
        },
        context_instance_id: contextId,
        status: ACTIVE
      };

      const joins = {
        select: {
          fk_eqms_object_id: true,
          eqms_object: {
            select: {
              entity_id: true
            }
          }
        }
      };

      const results = await this.fetchAllRecord({
        prisma,
        model: 'eqms_object_context',
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return results;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Function Name: getFormIdsBySlug
   * Classification : Confidential
   * Description: Repository function to get form IDs for given form slugs
   * Created Date: 18-09-2025
   * Author: Aravind Sekar
   */
  async getFormIdsBySlug(payload, correlationId, prisma) {
    const methodName = workflowActionConstants.SERVICE_NAMES.GET_FORM_IDS_BY_SLUG;
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      // Logger start
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: REPO
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { formSlugs, tenantKey, orgId } = payload;

      // Query eqms_form table to get form IDs
      const whereCondition = {
        eqms_tenant_key: tenantKey,
        fk_eqms_organization_id: orgId,
        slug: {
          in: formSlugs
        },
        status: ACTIVE
      };

      const joins = {
        select: {
          ref_id: true,
          form_name: true
        }
      };

      const results = await this.fetchAllRecord({
        prisma,
        model: 'eqms_form',
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      // Map results to return format
      const formIds = results.map(form => form.ref_id);

      // Logger end
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      return formIds;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
  async findUserDepartment(payload, prisma, correlationId) {
    //--------------//
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_USER_DEPARTMENT,
      moduleName: MODULE_NAME,
      type: INFO
    };
    try {
      // Start the logic
      commonLoggerObj.message = START({
        moduleName: MODULE_NAME,
        process: FIND_USER_DEPARTMENT,
        type: REPO
      });
      const messageObj = createLogMessageObj(commonLoggerObj);
      logger.info(messageObj);
      const joins = {
        select: {
          eqms_organization_employee: {
            select: {
              fk_eqms_organization_department_id: true,
              eqms_organization_department: { select: { department_name: true } }
            }
          }
        }
      };
      const userDepartment = await this.fetchAllRecord({
        correlationId,
        data: payload,
        model: USER,
        moduleName: MODULE_NAME,
        prisma,
        joins
      });
      commonLoggerObj.message = END({
        module: MODULE_NAME,
        process: FIND_USER_DEPARTMENT,
        type: REPO
      });
      commonLoggerObj.message = END(messageObj);
      const successMessageObj = createLogMessageObj(commonLoggerObj);
      logger.info(successMessageObj);
      return userDepartment;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  /**
   * Function Name: async
   * Classification : Confidential
   * Description: Function to fetch department head
   * Created Date: 10-10-2025
   * Author: venkata surya
   */
  async findDepartmentHeadRole(correlationId, db, whereCondition) {
    //--------------//
    //logger init
    const commonInfoObj = {
      uniqueId: correlationId,
      methodName: FIND_DEPARTMENT_HEAD_ROLE,
      type: INFO,
      moduleName: MODULE_NAME
    };
    // logger start
    commonInfoObj.message = START({
      process: FETCH,
      moduleName: FIND_DEPARTMENT_HEAD_ROLE,
      type: REPO
    });
    const startLog = createLogMessageObj(commonInfoObj);
    logger.info(startLog);
    //--------------//
    const roleData = await this.fetchAllRecord({
      prisma: db,
      model: EQMS_ROLES_LK,
      data: whereCondition,
      correlationId,
      moduleName: MODULE_NAME
    });
    const response = RoleResponseDTO.roleResponseDTOMapper(roleData);
    //--------------//
    //logger end
    commonInfoObj.message = END({
      process: FETCH,
      moduleName: FIND_DEPARTMENT_HEAD_ROLE,
      type: REPO
    });
    const endLog = createLogMessageObj(commonInfoObj);
    logger.info(endLog);
    //--------------//
    return response;
  }

  /**
   * @confidential
   * Function Name: checkFormEnabledByConfig
   * Classification : Confidential
   * Description: Check if a form is enabled based on dynamic configuration using fetchRecord
   * @param {Object} payload - The payload containing project information
   * @param {Object} config - The dynamic configuration for the form
   * @param {string} correlationId - The correlation ID for logging
   * @param {Object} prisma - The Prisma client instance
   * @returns {Promise<boolean>} True if form is enabled, false otherwise
   * @author Venkata Surya
   * @created 13-10-2025
   */
  async checkFormEnabledByConfig(payload, config, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: CHECK_FORM_ENABLED_BY_CONFIG,
      type: INFO,
      moduleName: MODULE_NAME
    };
    // Logger start
    commonLoggerObj.message = START({
      process: FETCH,
      moduleName: CHECK_FORM_ENABLED_BY_CONFIG,
      type: REPO
    });
    const startLog = createLogMessageObj(commonLoggerObj);
    logger.info(startLog);

    const condition = {
      eqms_tenant_key: payload.tenantKey,
      fk_eqms_organization_id: payload.orgId,
      fk_eqms_menu_instance_type_id: payload.contextId || payload.projectId,
      menu_slug: config.checkValue,
      status: ACTIVE
    };

    const record = await this.fetchRecord({
      prisma,
      model: EQMS_MENU_INSTANCE,
      data: condition,
      correlationId,
      moduleName: MODULE_NAME
    });

    const isEnabled = !!record;

    // Logger end
    commonLoggerObj.message = END({
      process: FETCH,
      moduleName: CHECK_FORM_ENABLED_BY_CONFIG,
      type: REPO
    });
    const endLog = createLogMessageObj(commonLoggerObj);
    logger.info(endLog);

    return isEnabled;
  }
  async findDeviationNoteExists(payload, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FIND_DEVIATION_NOTE_EXISTS,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: FETCH,
        module: MODULE_NAME,
        type: REPO
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);

      logger.info(startLog);
      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.orgId,
        fk_eqms_incoming_inspection_results_id: payload.contextId[numbers.ZERO],
        status: ACTIVE
      };
      const deviationNote = await this.fetchRecord({
        prisma,
        model: INCOMING_INSPECTION_DEVIATION_NOTE_MODEL,
        data: whereCondition,
        correlationId,
        moduleName: MODULE_NAME
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return deviationNote;
    }
    catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }

  /**
   * Repository method to fetch form owner user ID by context type and unique ID
   * @description
   * Fetches the owner (user_id) from eqms_object table using a single query with joins:
   * - Queries eqms_object_context joined with eqms_context_types (filtered by context_slug)
   * - Joined with eqms_object to get the owner (fk_eqms_owner_id)
   * - Filtered by context_instance_id = uniqueId
   * @function fetchFormOwnerByFormIdAndUniqueId
   * @param {Object} payload - Query payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} payload.contextType - Context type (context_slug)
   * @param {number} payload.uniqueId - Unique ID (context_instance_id)
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} prisma - Prisma client instance
   * @returns {Promise<number|null>} Owner user ID (fk_eqms_owner_id) or null if not found
   * @throws {Error} If database operation fails
   * @author Venkata Surya
   * @created 15-10-2025
   * @classification Confidential
   */
  async fetchFormOwnerByFormIdAndUniqueId(payload, correlationId, prisma) {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_FORM_OWNER_BY_FORM_ID_AND_UNIQUE_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };

    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const { tenantKey, organizationId, contextType, uniqueId } = payload;

      // Single query with joins to fetch owner in one database call
      const objectContextRecords = await this.fetchAllRecord({
        correlationId,
        moduleName: MODULE_NAME,
        data: {
          eqms_context_types: {
            context_slug: contextType,
            eqms_tenant_key: tenantKey,
            fk_eqms_organization_id: organizationId,
            status: ACTIVE
          },
          eqms_object: {
            eqms_tenant_key: tenantKey,
            fk_eqms_organization_id: organizationId,
            status: ACTIVE
          },
          eqms_tenant_key: tenantKey,
          fk_eqms_organization_id: organizationId,
          context_instance_id: uniqueId,
          status: ACTIVE
        },
        model: OBJECT_CONTEXT,
        prisma,
        joins: {
          select: {
            eqms_object: {
              select: {
                fk_eqms_owner_id: true
              }
            }
          }
        }
      });

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);

      // Return the owner ID from the first record, or null if no records found
      return objectContextRecords?.[0]?.eqms_object?.fk_eqms_owner_id || null;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new WorkflowActionRepository();
