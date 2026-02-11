/**
 * File Name: incoming-inspection-repository.js
 * Description: Repository layer for Incoming Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-13
 * Classification: Confidential
 */

import BaseRepository from './base-repository.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import incomingInspectionConstants from '../constants/incoming-inspection-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import { IncomingInspectionResponseDTO } from '../DTOs/incoming-inspection-dto.js';
import commonConstants from '../constants/common-constants.js';

const {
  MODULE_NAME,
  REPO_NAMES: {
    FIND_INCOMING_INSPECTION_LIST,
    FIND_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID,
    FETCH_PROJECT_TYPE_ID_USING_SLUG
  },
  MODELS: {
    INCOMING_INSPECTION_PART_DETAILS_MODEL,
    PURCHASE_ORDER_MODEL,
    PROJECT_TYPE_MODEL
  }
} = incomingInspectionConstants;

const {
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  },
  MODULE_TYPE: { REPO },
  STATUS_VALUE: { ACTIVE }
} = commonConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

class IncomingInspectionRepository extends BaseRepository {
  /**
   * Repository method to find incoming inspection list
   * @function findIncomingInspectionList
   * @param {Object} payload - Criteria payload
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {number} payload.status - Optional status filter
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Incoming inspection list mapped to DTO
   * @author Dinesh
   * @since 2026-01-12
   * @classification Confidential
   */
  async findIncomingInspectionList(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_INCOMING_INSPECTION_LIST,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      if (payload.status !== undefined && payload.status !== null) {
        whereCondition.status = payload.status;
      }

      const joins = {
        select: {
          id: true,
          eqms_incoming_inspection_results: {
            where: {
              status: ACTIVE
            },
            select: {
              id: true
            }
          },
          eqms_goods_inward_detail: {
            where: {
              status: ACTIVE
            },
            select: {
              eqms_sanity_check_inspection: {
                where: {
                  status: ACTIVE
                },
                select: {
                  eqms_purchase_order_part_detail: {
                    where: {
                      fk_eqms_status_lk_id: ACTIVE
                    },
                    select: {
                      eqms_purchase_order: {
                        select: {
                          po_number: true
                        }
                      },
                      eqms_part_lk: {
                        where: {
                          status: ACTIVE
                        },
                        select: {
                          part_number: true
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      };

      const incomingInspectionRecords = await this.fetchAllRecord({
        prisma: db,
        model: INCOMING_INSPECTION_PART_DETAILS_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });

      const response =
        IncomingInspectionResponseDTO.getIncomingInspectionListResponseDTO(
          incomingInspectionRecords
        );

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
   * Repository method to find incoming inspection details by purchase order and optional inspection ID.
   * @function findIncomingInspectionByPurchaseOrderId
   * @param {Object} payload - Criteria payload
   * @param {number} payload.purchaseOrderId - Purchase order identifier (mandatory)
   * @param {number} payload.tenantKey - Tenant identifier
   * @param {number} payload.organizationId - Organization identifier
   * @param {string} correlationId - Correlation ID for logs
   * @param {import('@prisma/client').PrismaClient} db - Prisma client instance
   * @returns {Promise<Array<Object>>} Incoming inspection details mapped to DTO
   * @author Esakkiraja
   * @since 2025-11-04
   * @classification Confidential
   */
  async findIncomingInspectionByPurchaseOrderId(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FIND_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      const whereCondition = {
        id: payload.purchaseOrderId,
        eqms_tenant_key: payload.tenantKey,
        fk_eqms_organization_id: payload.organizationId
      };

      const joins = {
        select: {
          id: true,
          po_number: true,
          po_date: true,
          eqms_vendors: {
            select: {
              id: true,
              encrypted_vendor_name: true,
              eqms_vendor_type_lk: {
                select: {
                  id: true,
                  vendor_type: true
                }
              }
            }
          },
          eqms_goods_inward: {
            where: {
              fk_eqms_status_lk_id: ACTIVE
            },
            select: {
              id: true,
              eqms_goods_inward_detail: {
                where: {
                  status: ACTIVE
                },
                select: {
                  id: true,
                  fk_eqms_sanity_check_inspection_id: true,
                  received_quantity: true,
                  status: true,
                  eqms_sanity_check_inspection: {
                    where: {
                      status: ACTIVE
                    },
                    select: {
                      fk_eqms_purchase_order_part_detail_id: true,
                      eqms_purchase_order_part_detail: {
                        where: {
                          fk_eqms_status_lk_id: ACTIVE
                        },
                        select: {
                          id: true,
                          special_instructions: true,
                          eqms_part_lk: {
                            where: {
                              status: ACTIVE
                            },
                            select: {
                              id: true,
                              part_number: true,
                              aql: true,
                              drawing_number: true,
                              type: true,
                              eqms_bom_assembly_parts: {
                                select: {
                                  eqms_bom_assembly_part_details: {
                                    select: {
                                      eqms_part_quantity_type_lk: {
                                        select: {
                                          ref_id: true,
                                          part_quantity_type: true,
                                          slug: true
                                        }
                                      },
                                      eqms_part_component_type_lk: {
                                        select: {
                                          ref_id: true,
                                          part_component_type: true,
                                          slug: true
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      };

      const purchaseOrderRecords = await this.fetchAllRecord({
        prisma: db,
        model: PURCHASE_ORDER_MODEL,
        data: whereCondition,
        joins,
        correlationId,
        moduleName: MODULE_NAME
      });
      const response =
        IncomingInspectionResponseDTO.getIncomingInspectionByPurchaseOrderIdResponseDTO(
          purchaseOrderRecords
        );

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return response;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
  async fetchProjectTypeIdUsingSlug(payload, correlationId, prisma) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_PROJECT_TYPE_ID_USING_SLUG,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: REPO };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);
      const projectTypeRecord = await this.fetchIdUsingSlug({
        prisma,
        model: PROJECT_TYPE_MODEL,
        condition: {
          eqms_tenant_key: payload.tenantKey,
          fk_eqms_organization_id: payload.organizationId,
          slug: payload.contextType
        },
        correlationId,
        moduleName: MODULE_NAME
      });
      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return projectTypeRecord;
    } catch (error) {
      const err = error;
      throw err;
    }
  }
}

export default new IncomingInspectionRepository();
