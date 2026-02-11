/**
 * File Name: sanity-specification-checklist-service.js
 * Description: Service layer for Sanity Specification Checklist module
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import sanitySpecChecklistConstants from '../constants/sanity-specification-checklist-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import sanitySpecChecklistRepository from '../repositories/sanity-specification-checklist-repository.js';
import { fetchSecrets } from '../helpers/fetch-secrets-by-lambda.js';
import { decryptData } from '../utils/encryption.js';
import errorHelper from '../helpers/error-helpers.js';
import { withDraftManagement } from '../decorators/draft-enabled-service.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

const { CONTEXT_TYPES } = menuSlugConstants;
const { SANITY_SPEC_CHECKLIST } = menuSlugConstants.MENU_SLUG;

const {
  MODULE_NAME,
  SERVICE_NAMES: {
    FETCH_SANITY_SPEC_CHECKLIST_LIST,
    FETCH_SANITY_SPEC_CHECKLIST_BY_ID,
    UPSERT_SANITY_SPEC_CHECKLIST,
    FETCH_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
    DELETE_SANITY_SPEC_CHECKLIST
  },
  ERROR_MESSAGES: {
    INVALID_SPECIFICATION_DATA,
    DUPLICATE_GROUP_NAMES,
    GROUP_NAMES_ALREADY_EXIST,
    GROUP_ID_REQUIRED,
    APPLICABLE_GROUP_ID_REQUIRED
  },
  DEFAULT_VALUES: { STATUS_ID: DEFAULT_STATUS_ID, DISPLAY_ORDER: DEFAULT_DISPLAY_ORDER }
} = sanitySpecChecklistConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH, UPSERT, DELETE, INSERT }
  },
  LAMBDA_CONFIG: { KMS_KEY_SUFFIX, TENANT_APP, TENANT_KEY },
  CACHE: { CACHE_PREFIX },
  RESOURCE_TYPE: { DEK },
  INDEXES: { ZERO },
  CONDITIONS: { EMPTY_ARRAY_LENGTH },
  HTTP_STATUS: { BAD_REQUEST, DATA_CONFLICT }
} = commonConstants;

/**
 * @description Service class for Sanity Specification Checklist business logic
 * @class
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
class SanitySpecChecklistService {
  /**
   * @description Fetches the list of sanity specification checklists from the repository
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.purchaseOrderId] - Optional purchase order ID filter
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of checklist records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  fetchSanitySpecChecklistList = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_SANITY_SPEC_CHECKLIST_LIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      let response = await sanitySpecChecklistRepository.findSanitySpecChecklistList(
        payload,
        correlationId,
        db
      );

      // Decrypt vendor_name for list response
      if (response?.length > ZERO) {
        try {
          const cacheKey = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
          const loggerPayload = {
            correlationId,
            moduleName: MODULE_NAME,
            methodType: SERVICE
          };
          const { decryptedData: encryptionKey } = await fetchSecrets(
            { ...loggerPayload },
            payload.tenantKey,
            cacheKey,
            DEK,
            TENANT_APP,
            TENANT_KEY
          );
          const dekKey = encryptionKey;
          response = await Promise.all(
            response.map(async row => {
              if (row?.vendor_name?.includes(':')) {
                try {
                  const decrypted = await decryptData(row.vendor_name, dekKey, {
                    correlationId,
                    moduleName: MODULE_NAME
                  });
                  return { ...row, vendor_name: decrypted };
                } catch (error) {
                  const err = error;
                  throw err;
                }
              }
              return row;
            })
          );
        } catch (e) {
          // Log decryption failure but continue without decryption
          const decryptionErrorLog = createLogMessageObj({
            uniqueId: correlationId,
            methodName: FETCH_SANITY_SPEC_CHECKLIST_LIST,
            type: ERROR,
            moduleName: MODULE_NAME,
            message: `Failed to decrypt vendor_name: ${e?.message || 'Unknown error'}`
          });
          logger.error(decryptionErrorLog);
        }
      }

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
  };

  /**
   * @description Fetches a sanity specification checklist by ID from the repository
   * @param {Object} payload - The payload containing ID criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.sanitySpecChecklistId - The sanity spec checklist ID
   * @param {number} [payload.purchaseOrderId] - Optional purchase order ID filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of checklist records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  fetchSanitySpecChecklistById = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_SANITY_SPEC_CHECKLIST_BY_ID,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Check for draft data
      const draftData = await this.checkDraftData(
        payload,
        correlationId,
        db,
        SANITY_SPEC_CHECKLIST,
        CONTEXT_TYPES.PURCHASE_ORDER,
        payload?.purchaseOrderId
      );
      if (draftData) {
        commonLoggerObj.message = END({ process: FETCH, moduleName: MODULE_NAME, type: SERVICE });
        logger.info(createLogMessageObj(commonLoggerObj));
        return draftData;
      }

      let response = await sanitySpecChecklistRepository.findSanitySpecChecklistById(
        payload,
        correlationId,
        db
      );

      // Decrypt vendor_name for by ID response
      if (response?.length > ZERO) {
        try {
          const cacheKey = `${CACHE_PREFIX}${payload.tenantKey}${KMS_KEY_SUFFIX}`;
          const loggerPayload = {
            correlationId,
            moduleName: MODULE_NAME,
            methodType: SERVICE
          };
          const { decryptedData: encryptionKey } = await fetchSecrets(
            { ...loggerPayload },
            payload.tenantKey,
            cacheKey,
            DEK,
            TENANT_APP,
            TENANT_KEY
          );
          const dekKey = encryptionKey;
          response = await Promise.all(
            response.map(async item => {
              if (item.vendor_name) {
                try {
                  const decrypted = await decryptData(item.vendor_name, dekKey, {
                    correlationId,
                    moduleName: MODULE_NAME
                  });
                  return { ...item, vendor_name: decrypted };
                } catch (error) {
                  const err = error;
                  throw err;
                }
              }
              return item;
            })
          );
        } catch (e) {
          // Log decryption failure but continue without decryption
          const decryptionErrorLog = createLogMessageObj({
            uniqueId: correlationId,
            methodName: FETCH_SANITY_SPEC_CHECKLIST_BY_ID,
            type: ERROR,
            moduleName: MODULE_NAME,
            message: `Failed to decrypt vendor_name: ${e?.message}'}`
          });
          logger.error(decryptionErrorLog);
        }
      }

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
  };

  /**
   * @description Soft delete sanity spec checklist (main table only)
   * @param {Object} payload
   * @param {number} payload.tenantKey
   * @param {number} payload.organizationId
   * @param {number} payload.sanitySpecChecklistId
   * @param {number} payload.modifiedBy
   * @param {string} correlationId
   * @param {import('@prisma/client').PrismaClient} db
   * @returns {Promise<Array>} Updated record
   */
  deleteSanitySpecChecklist = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: DELETE_SANITY_SPEC_CHECKLIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: DELETE, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const response = await sanitySpecChecklistRepository.deleteSanitySpecChecklist(
        payload,
        correlationId,
        db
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
  };

  /**
   * @description Creates or updates sanity specification checklist with specifications
   * @param {Object} payload - The payload containing checklist data
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} payload.purchaseOrderId - The purchase order ID
   * @param {Array} payload.specifications - Array of specification objects
   * @param {number} payload.createdBy - User creating the record
   * @param {number} payload.modifiedBy - User modifying the record
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Object containing the checklist ID
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  upsertSanitySpecChecklist = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: UPSERT_SANITY_SPEC_CHECKLIST,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = {
        process: UPSERT,
        module: MODULE_NAME,
        type: SERVICE
      };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const {
        tenantKey,
        organizationId,
        purchaseOrderId,
        specifications,
        createdBy,
        modifiedBy,
        statusId
      } = payload;

      // Validate specifications array
      if (
        !specifications ||
        !Array.isArray(specifications) ||
        specifications.length === EMPTY_ARRAY_LENGTH
      ) {
        throw errorHelper.setErrorObj(BAD_REQUEST, INVALID_SPECIFICATION_DATA);
      }

      // Find or create the main checklist record
      const { id: checklistId } = await sanitySpecChecklistRepository.findOrCreateChecklist(
        {
          tenantKey,
          organizationId,
          purchaseOrderId,
          statusId,
          createdBy
        },
        correlationId,
        db
      );

      // Set contextId based on operation type
      // If create (insert): contextId = null, if update: contextId = purchaseOrderId
      const contextId = purchaseOrderId;
      const contextType = CONTEXT_TYPES.PURCHASE_ORDER;

      // Build group mapping (no DB calls in loop)
      const groupMap = await this.buildGroupMapping(
        specifications,
        tenantKey,
        organizationId,
        createdBy,
        correlationId,
        db
      );

      // Update existing group names when is_new_group is false and group_name is provided
      await this.updateGroupNamesIfNeeded(
        specifications,
        tenantKey,
        organizationId,
        modifiedBy,
        correlationId,
        db
      );

      // Process details in batches (handles applicable groups + details)
      await this.processSpecificationDetails({
        specifications,
        checklistId,
        groupMap,
        tenantKey,
        organizationId,
        createdBy,
        modifiedBy,
        correlationId,
        db
      });

      // Clear draft data after successful upsertion
      await this.clearDraftData(
        payload,
        correlationId,
        db,
        SANITY_SPEC_CHECKLIST,
        contextType,
        contextId
      );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return { id: checklistId };
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  };

  /**
   * @description Collects group information from specifications
   * @param {Array} specifications - Array of specification objects
   * @returns {Object} Object containing groupMap, newGroupNames, groupNameCount
   * @private
   */
  _collectGroupInfo = specifications => {
    const groupMap = {};
    const newGroupNames = [];
    const groupNamesMap = {};
    const groupNameCount = {};

    for (const spec of specifications) {
      if (this._isNewGroup(spec) && this._hasGroupName(spec)) {
        const groupKey = spec.group_name.trim();
        this._trackNewGroup(groupKey, groupNameCount, newGroupNames, groupNamesMap);
      } else if (this._hasGroupId(spec)) {
        const groupKey = `id_${spec.group_id}`;
        groupMap[groupKey] = parseInt(spec.group_id);
      }
    }

    return { groupMap, newGroupNames, groupNameCount };
  };

  /**
   * @description Checks if specification is marked as new group
   * @param {Object} spec - Specification object
   * @returns {boolean} True if is_new_group is true
   * @private
   */
  _isNewGroup = spec => spec.is_new_group === true || spec.is_new_group === 'true';

  /**
   * @description Checks if specification has a group name
   * @param {Object} spec - Specification object
   * @returns {boolean} True if group_name exists and is not empty
   * @private
   */
  _hasGroupName = spec => spec.group_name && spec.group_name !== '';

  /**
   * @description Checks if specification has a group ID
   * @param {Object} spec - Specification object
   * @returns {boolean} True if group_id exists and is not empty
   * @private
   */
  _hasGroupId = spec => spec.group_id && spec.group_id !== '';

  /**
   * @description Tracks a new group for validation and creation
   * @param {string} groupKey - The trimmed group name
   * @param {Object} groupNameCount - Object tracking group name counts
   * @param {Array} newGroupNames - Array of new group names
   * @param {Object} groupNamesMap - Map of group names already added
   * @private
   */
  _trackNewGroup = (groupKey, groupNameCount, newGroupNames, groupNamesMap) => {
    if (!groupNameCount[groupKey]) {
      groupNameCount[groupKey] = 0;
    }
    groupNameCount[groupKey]++;

    if (!groupNamesMap[groupKey]) {
      newGroupNames.push(groupKey);
      groupNamesMap[groupKey] = true;
    }
  };

  /**
   * @description Validates that new group names are unique in payload
   * @param {Object} groupNameCount - Object tracking group name counts
   * @throws {Error} If duplicate group names found
   * @private
   */
  _validateGroupNameUniqueness = groupNameCount => {
    const duplicateGroupNames = Object.keys(groupNameCount).filter(
      name => groupNameCount[name] > 1
    );
    if (duplicateGroupNames.length > ZERO) {
      throw errorHelper.setErrorObj(
        DATA_CONFLICT,
        `${DUPLICATE_GROUP_NAMES}: ${duplicateGroupNames.join(', ')}`
      );
    }
  };

  /**
   * @description Creates new groups in batch after validating they don't exist
   * @param {Array} newGroupNames - Array of new group names to create
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} createdBy - User creating records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Map of group name to group ID
   * @private
   */
  _createNewGroups = async (
    newGroupNames,
    tenantKey,
    organizationId,
    createdBy,
    correlationId,
    db
  ) => {
    const groups = await sanitySpecChecklistRepository.findSanitySpecChecklistGroupsByNames(
      {
        tenantKey,
        organizationId,
        groupNames: newGroupNames
      },
      correlationId,
      db
    );

    // Transform groups array to map: { [group_name]: group }
    const existingGroups = {};
    for (const group of groups) {
      existingGroups[group.group_name] = group;
    }

    const existingGroupNames = Object.keys(existingGroups);
    if (existingGroupNames.length > ZERO) {
      throw errorHelper.setErrorObj(
        DATA_CONFLICT,
        `${GROUP_NAMES_ALREADY_EXIST}: ${existingGroupNames.join(', ')}`
      );
    }

    const result = await sanitySpecChecklistRepository.insertSanitySpecChecklistGroupsBatch(
      {
        tenantKey,
        organizationId,
        groups: newGroupNames.map(name => ({ groupName: name })),
        createdBy
      },
      correlationId,
      db
    );

    // Transform result array to map: { [group_name]: ref_id }
    const newGroups = {};
    for (const group of result) {
      newGroups[group.group_name] = group.ref_id;
    }

    return newGroups;
  };

  /**
   * @description Builds group ID mapping by batch fetching/creating groups
   * @param {Array} specifications - Array of specification objects
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} createdBy - User creating records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Map of group identifier to group ID
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  buildGroupMapping = async (
    specifications,
    tenantKey,
    organizationId,
    createdBy,
    correlationId,
    db
  ) => {
    const { groupMap, newGroupNames, groupNameCount } = this._collectGroupInfo(specifications);

    this._validateGroupNameUniqueness(groupNameCount);

    if (newGroupNames.length > ZERO) {
      const newGroups = await this._createNewGroups(
        newGroupNames,
        tenantKey,
        organizationId,
        createdBy,
        correlationId,
        db
      );
      Object.assign(groupMap, newGroups);
    }

    return groupMap;
  };

  /**
   * @description Updates existing group names when is_new_group is false and group_name is provided
   * @param {Array} specifications - Array of specification objects
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} modifiedBy - User modifying records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @private
   */
  updateGroupNamesIfNeeded = async (
    specifications,
    tenantKey,
    organizationId,
    modifiedBy,
    correlationId,
    db
  ) => {
    const groupsByRefId = {};

    for (const spec of specifications) {
      if (!this._isNewGroup(spec) && this._hasGroupId(spec) && this._hasGroupName(spec)) {
        const refId = parseInt(spec.group_id, 10);
        if (!Number.isNaN(refId)) {
          groupsByRefId[refId] = spec.group_name.trim();
        }
      }
    }

    const groupEntries = Object.entries(groupsByRefId);
    if (groupEntries.length === ZERO) {
      return;
    }

    const groups = groupEntries.map(([refId, groupName]) => ({
      refId: parseInt(refId, 10),
      groupName
    }));

    await sanitySpecChecklistRepository.updateSanitySpecChecklistGroupsIterative(
      {
        tenantKey,
        organizationId,
        modifiedBy,
        groups
      },
      correlationId,
      db
    );
  };

  /**
   * @description Builds applicable group mapping by batch creating/updating applicable groups
   * @param {Array} specifications - Array of specification objects
   * @param {number} checklistId - The checklist ID
   * @param {Object} groupMap - Map of group identifiers to group IDs
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} createdBy - User creating records
   * @param {number} modifiedBy - User modifying records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Map of composite key (group + order) to applicable group ID
   * @private
   */
  buildApplicableGroupMapping = async params => {
    const {
      specifications,
      checklistId,
      groupMap,
      tenantKey,
      organizationId,
      createdBy,
      modifiedBy,
      correlationId,
      db
    } = params;

    const { newApplicableGroupsByKey, existingApplicableGroupsById } =
      this._collectApplicableGroupInfoForApplicableGroups(specifications, groupMap);

    const applicableGroupMap = await this._createNewApplicableGroups({
      newApplicableGroupsByKey,
      checklistId,
      tenantKey,
      organizationId,
      createdBy,
      correlationId,
      db
    });

    await this._updateExistingApplicableGroups({
      existingApplicableGroupsById,
      tenantKey,
      organizationId,
      modifiedBy,
      correlationId,
      db
    });

    return applicableGroupMap;
  };

  /**
   * @description Collects info required to create/update applicable groups
   * @param {Array} specifications - Array of specification objects
   * @param {Object} groupMap - Map of group identifiers to group IDs
   * @returns {{ newApplicableGroupsByKey: Object, existingApplicableGroupsById: Object }}
   * @private
   */
  _collectApplicableGroupInfoForApplicableGroups = (specifications, groupMap) => {
    const newApplicableGroupsByKey = {};
    const existingApplicableGroupsById = {};

    for (const spec of specifications) {
      const groupId = this._resolveGroupId(spec, groupMap);
      const applicableGroupDisplayOrder = this._getApplicableGroupDisplayOrderFromSpec(spec);

      if (spec.applicable_group_id && spec.applicable_group_id !== '') {
        this._addExistingApplicableGroupInfo(
          spec,
          groupId,
          applicableGroupDisplayOrder,
          existingApplicableGroupsById
        );
      } else {
        this._addNewApplicableGroupInfo(
          groupId,
          applicableGroupDisplayOrder,
          newApplicableGroupsByKey
        );
      }
    }

    return { newApplicableGroupsByKey, existingApplicableGroupsById };
  };

  /**
   * @description Creates new applicable groups in batch and returns mapping
   * @param {Object} params - Parameters object
   * @param {Object} params.newApplicableGroupsByKey - New applicable groups keyed by composite key
   * @param {number} params.checklistId - Checklist ID
   * @param {number} params.tenantKey - Tenant key
   * @param {number} params.organizationId - Organization ID
   * @param {number} params.createdBy - User creating records
   * @param {string} params.correlationId - Correlation ID
   * @param {Object} params.db - DB connection
   * @returns {Promise<Object>} Map of composite key to applicable group ID
   * @private
   */
  _createNewApplicableGroups = async ({
    newApplicableGroupsByKey,
    checklistId,
    tenantKey,
    organizationId,
    createdBy,
    correlationId,
    db
  }) => {
    const applicableGroupMap = {};
    const newApplicableGroups = Object.values(newApplicableGroupsByKey);

    if (newApplicableGroups.length === ZERO) {
      return applicableGroupMap;
    }

    const createdApplicableGroups =
      await sanitySpecChecklistRepository.insertSanitySpecChecklistApplicableGroupsBatch(
        {
          checklistId,
          tenantKey,
          organizationId,
          groups: newApplicableGroups,
          createdBy
        },
        correlationId,
        db
      );

    for (const group of createdApplicableGroups) {
      const groupId = group.fk_eqms_sanity_spec_checklist_group_lk_id;
      const displayOrder =
        group.display_order !== undefined && group.display_order !== null
          ? group.display_order
          : DEFAULT_DISPLAY_ORDER;
      const key = `g_${groupId}_o_${displayOrder}`;
      applicableGroupMap[key] = group.id;
    }

    return applicableGroupMap;
  };

  /**
   * @description Adds existing applicable group info into accumulator map
   * @param {Object} spec - Specification object
   * @param {number} groupId - Resolved group ID
   * @param {number} applicableGroupDisplayOrder - Applicable group display order
   * @param {Object} existingApplicableGroupsById - Accumulator keyed by applicable group ID
   * @private
   */
  _addExistingApplicableGroupInfo = (
    spec,
    groupId,
    applicableGroupDisplayOrder,
    existingApplicableGroupsById
  ) => {
    const applicableGroupId = parseInt(spec.applicable_group_id, 10);

    if (Number.isNaN(applicableGroupId) || existingApplicableGroupsById[applicableGroupId]) {
      return;
    }

    existingApplicableGroupsById[applicableGroupId] = {
      applicableGroupId,
      groupId,
      displayOrder: applicableGroupDisplayOrder
    };
  };

  /**
   * @description Adds new applicable group info into accumulator map
   * @param {number} groupId - Resolved group ID
   * @param {number} applicableGroupDisplayOrder - Applicable group display order
   * @param {Object} newApplicableGroupsByKey - Accumulator keyed by composite key
   * @private
   */
  _addNewApplicableGroupInfo = (groupId, applicableGroupDisplayOrder, newApplicableGroupsByKey) => {
    const key = `g_${groupId}_o_${applicableGroupDisplayOrder}`;

    if (newApplicableGroupsByKey[key]) {
      return;
    }

    newApplicableGroupsByKey[key] = {
      groupId,
      displayOrder: applicableGroupDisplayOrder
    };
  };

  /**
   * @description Updates existing applicable groups in batch
   * @param {Object} params - Parameters object
   * @param {Object} params.existingApplicableGroupsById - Existing applicable groups keyed by ID
   * @param {number} params.tenantKey - Tenant key
   * @param {number} params.organizationId - Organization ID
   * @param {number} params.modifiedBy - User modifying records
   * @param {string} params.correlationId - Correlation ID
   * @param {Object} params.db - DB connection
   * @returns {Promise<void>}
   * @private
   */
  _updateExistingApplicableGroups = async ({
    existingApplicableGroupsById,
    tenantKey,
    organizationId,
    modifiedBy,
    correlationId,
    db
  }) => {
    const existingApplicableGroups = Object.values(existingApplicableGroupsById);

    if (existingApplicableGroups.length === ZERO) {
      return;
    }

    await sanitySpecChecklistRepository.updateSanitySpecChecklistApplicableGroupsIterative(
      {
        tenantKey,
        organizationId,
        modifiedBy,
        groups: existingApplicableGroups
      },
      correlationId,
      db
    );
  };

  /**
   * @description Resolves group ID from specification using groupMap
   * @param {Object} spec - Specification object
   * @param {Object} groupMap - Map of group identifiers to group IDs
   * @returns {number} The resolved group ID
   * @throws {Error} If group ID cannot be resolved
   * @private
   */
  _resolveGroupId = (spec, groupMap) => {
    let groupId = null;

    if (spec.group_name && spec.group_name !== '') {
      groupId = groupMap[spec.group_name];
    }

    if (!groupId && spec.group_id && spec.group_id !== '') {
      groupId = groupMap[`id_${spec.group_id}`] || parseInt(spec.group_id);
    }

    if (!groupId) {
      throw errorHelper.setErrorObj(BAD_REQUEST, GROUP_ID_REQUIRED);
    }

    return groupId;
  };

  /**
   * @description Prepares specification detail objects for insert/update
   * @param {Array} specifications - Array of specification objects
   * @param {number} checklistId - The checklist ID
   * @param {Object} groupMap - Map of group identifiers to group IDs
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} modifiedBy - User modifying records
   * @returns {Object} Object containing detailsToInsert and detailsToUpdate arrays
   * @private
   */
  _prepareSpecificationDetails = (
    specifications,
    checklistId,
    groupMap,
    applicableGroupMap,
    tenantKey,
    organizationId,
    modifiedBy
  ) => {
    const detailsToInsert = [];
    const detailsToUpdate = [];

    for (const spec of specifications) {
      this._addSpecificationDetailRecord({
        spec,
        checklistId,
        groupMap,
        applicableGroupMap,
        tenantKey,
        organizationId,
        modifiedBy,
        detailsToInsert,
        detailsToUpdate
      });
    }

    return { detailsToInsert, detailsToUpdate };
  };

  /**
   * @description Builds insert/update payload for a single specification detail
   * @param {Object} params - Parameters object
   * @param {Object} params.spec - Specification object
   * @param {number} params.checklistId - Checklist ID
   * @param {Object} params.groupMap - Map of group identifiers to group IDs
   * @param {Object} params.applicableGroupMap - Map of composite key to applicable group ID
   * @param {number} params.tenantKey - Tenant key
   * @param {number} params.organizationId - Organization ID
   * @param {number} params.modifiedBy - User modifying records
   * @param {Array} params.detailsToInsert - Accumulator for insert payloads
   * @param {Array} params.detailsToUpdate - Accumulator for update payloads
   * @private
   */
  _addSpecificationDetailRecord = ({
    spec,
    checklistId,
    groupMap,
    applicableGroupMap,
    tenantKey,
    organizationId,
    modifiedBy,
    detailsToInsert,
    detailsToUpdate
  }) => {
    const groupId = this._resolveGroupId(spec, groupMap);
    const specificationDetailId = this._parseSpecificationDetailId(spec);
    const statusId = this._getStatusIdFromSpec(spec);
    const displayOrder = this._getDisplayOrderFromSpec(spec);
    const applicableGroupDisplayOrder = this._getApplicableGroupDisplayOrderFromSpec(spec);

    const applicableGroupId = this._resolveApplicableGroupId(
      spec,
      groupId,
      applicableGroupDisplayOrder,
      applicableGroupMap
    );

    if (specificationDetailId) {
      detailsToUpdate.push(
        this._buildUpdateDetailPayload({
          specificationDetailId,
          checklistId,
          applicableGroupId,
          spec,
          displayOrder,
          statusId,
          tenantKey,
          organizationId,
          modifiedBy
        })
      );
      return;
    }

    detailsToInsert.push(
      this._buildInsertDetailPayload({
        checklistId,
        applicableGroupId,
        spec,
        displayOrder,
        statusId
      })
    );
  };

  /**
   * @description Parses status ID from specification with fallback to default
   * @param {Object} spec - Specification object
   * @returns {number} Parsed status ID
   * @private
   */
  _getStatusIdFromSpec = spec =>
    spec.status_id && spec.status_id !== '' ? parseInt(spec.status_id, 10) : DEFAULT_STATUS_ID;

  /**
   * @description Parses display order for specification detail
   * @param {Object} spec - Specification object
   * @returns {number} Parsed display order
   * @private
   */
  _getDisplayOrderFromSpec = spec => {
    const rawDisplayOrder =
      spec.specification_display_order !== undefined && spec.specification_display_order !== null
        ? spec.specification_display_order
        : spec.display_order;

    if (rawDisplayOrder === undefined || rawDisplayOrder === null) {
      return DEFAULT_DISPLAY_ORDER;
    }

    return parseInt(rawDisplayOrder, 10);
  };

  /**
   * @description Parses applicable group display order
   * @param {Object} spec - Specification object
   * @returns {number} Parsed applicable group display order
   * @private
   */
  _getApplicableGroupDisplayOrderFromSpec = spec => {
    const rawApplicableGroupDisplayOrder =
      spec.applicable_group_display_order !== undefined &&
      spec.applicable_group_display_order !== null
        ? spec.applicable_group_display_order
        : DEFAULT_DISPLAY_ORDER;

    if (rawApplicableGroupDisplayOrder === undefined || rawApplicableGroupDisplayOrder === null) {
      return DEFAULT_DISPLAY_ORDER;
    }

    return parseInt(rawApplicableGroupDisplayOrder, 10);
  };

  /**
   * @description Builds update payload for specification detail
   * @param {Object} params - Parameters object
   * @returns {Object} Update payload
   * @private
   */
  _buildUpdateDetailPayload = ({
    specificationDetailId,
    checklistId,
    applicableGroupId,
    spec,
    displayOrder,
    statusId,
    tenantKey,
    organizationId,
    modifiedBy
  }) => ({
    detailId: specificationDetailId,
    checklistId,
    applicableGroupId,
    specification: spec.specification,
    sequenceOrder: displayOrder,
    statusId,
    tenantKey,
    organizationId,
    modifiedBy
  });

  /**
   * @description Builds insert payload for specification detail
   * @param {Object} params - Parameters object
   * @returns {Object} Insert payload
   * @private
   */
  _buildInsertDetailPayload = ({
    checklistId,
    applicableGroupId,
    spec,
    displayOrder,
    statusId
  }) => ({
    checklistId,
    applicableGroupId,
    specification: spec.specification,
    sequenceOrder: displayOrder,
    statusId
  });

  /**
   * @description Parses specification detail ID from spec object
   * @param {Object} spec - Specification object
   * @returns {number|null} Parsed detail ID or null
   * @private
   */
  _parseSpecificationDetailId = spec =>
    spec.specification_detail_id && spec.specification_detail_id !== ''
      ? parseInt(spec.specification_detail_id)
      : null;

  /**
   * @description Resolves applicable group ID for a specification
   * @param {Object} spec - Specification object
   * @param {number} groupId - Resolved group ID
   * @param {number} applicableGroupDisplayOrder - Applicable group display order
   * @param {Object} applicableGroupMap - Map of composite key to applicable group ID
   * @returns {number} The resolved applicable group ID
   * @throws {Error} If applicable group ID cannot be resolved
   * @private
   */
  _resolveApplicableGroupId = (spec, groupId, applicableGroupDisplayOrder, applicableGroupMap) => {
    if (spec.applicable_group_id && spec.applicable_group_id !== '') {
      return parseInt(spec.applicable_group_id, 10);
    }

    const key = `g_${groupId}_o_${applicableGroupDisplayOrder}`;
    const applicableGroupId = applicableGroupMap[key];

    if (!applicableGroupId) {
      throw errorHelper.setErrorObj(BAD_REQUEST, APPLICABLE_GROUP_ID_REQUIRED);
    }

    return applicableGroupId;
  };

  /**
   * @description Processes batch updates for specification details
   * @param {Array} detailsToUpdate - Array of detail objects to update
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} modifiedBy - User modifying records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @private
   */
  _processBatchUpdates = async (
    detailsToUpdate,
    tenantKey,
    organizationId,
    modifiedBy,
    correlationId,
    db
  ) => {
    if (detailsToUpdate.length === ZERO) {
      return;
    }

    await sanitySpecChecklistRepository.updateSanitySpecChecklistDetailsIterative(
      {
        tenantKey,
        organizationId,
        modifiedBy,
        details: detailsToUpdate
      },
      correlationId,
      db
    );
  };

  /**
   * @description Processes batch inserts for specification details
   * @param {Array} detailsToInsert - Array of detail objects to insert
   * @param {number} checklistId - The checklist ID
   * @param {number} tenantKey - The tenant key
   * @param {number} organizationId - The organization ID
   * @param {number} createdBy - User creating records
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<void>}
   * @private
   */
  _processBatchInserts = async (
    detailsToInsert,
    checklistId,
    tenantKey,
    organizationId,
    createdBy,
    correlationId,
    db
  ) => {
    if (detailsToInsert.length === ZERO) {
      return;
    }

    await sanitySpecChecklistRepository.insertSanitySpecChecklistDetailsBatch(
      {
        checklistId,
        tenantKey,
        organizationId,
        details: detailsToInsert,
        createdBy
      },
      correlationId,
      db
    );
  };

  /**
   * @description Processes specification details in batches (separate inserts/updates)
   * @param {Object} params - Parameters object
   * @param {Array} params.specifications - Array of specification objects
   * @param {number} params.checklistId - The checklist ID
   * @param {Object} params.groupMap - Map of group identifiers to group IDs
   * @param {number} params.tenantKey - The tenant key
   * @param {number} params.organizationId - The organization ID
   * @param {number} params.createdBy - User creating records
   * @param {number} params.modifiedBy - User modifying records
   * @param {string} params.correlationId - The correlation ID for tracking
   * @param {Object} params.db - The database connection object
   * @returns {Promise<void>}
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  processSpecificationDetails = async ({
    specifications,
    checklistId,
    groupMap,
    tenantKey,
    organizationId,
    createdBy,
    modifiedBy,
    correlationId,
    db
  }) => {
    const applicableGroupMap = await this.buildApplicableGroupMapping({
      specifications,
      checklistId,
      groupMap,
      tenantKey,
      organizationId,
      createdBy,
      modifiedBy,
      correlationId,
      db
    });

    const { detailsToInsert, detailsToUpdate } = this._prepareSpecificationDetails(
      specifications,
      checklistId,
      groupMap,
      applicableGroupMap,
      tenantKey,
      organizationId,
      modifiedBy
    );

    await this._processBatchUpdates(
      detailsToUpdate,
      tenantKey,
      organizationId,
      modifiedBy,
      correlationId,
      db
    );

    await this._processBatchInserts(
      detailsToInsert,
      checklistId,
      tenantKey,
      organizationId,
      createdBy,
      correlationId,
      db
    );
  };

  /**
   * @description Fetches sanity specification checklist groups for dropdown
   * @param {Object} payload - The payload containing filter criteria
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {number} [payload.status] - Optional status filter
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Array>} Array of group records
   * @author Dinesh
   * @created 11-11-2025
   * @classification Confidential
   */
  fetchSanitySpecChecklistGroupDropdown = async (payload, correlationId, db) => {
    const commonLoggerObj = {
      uniqueId: correlationId,
      methodName: FETCH_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
      type: INFO,
      moduleName: MODULE_NAME
    };
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const response = await sanitySpecChecklistRepository.findSanitySpecChecklistGroupDropdown(
        payload,
        correlationId,
        db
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
  };
}

export default new (withDraftManagement(SanitySpecChecklistService))();
