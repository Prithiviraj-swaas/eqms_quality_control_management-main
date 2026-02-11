/**
 * File Name: record-generation-dto.js
 * Description: Data Transfer Objects for Record Generation module
 * Author: Auto-generated
 * Created Date: 2025-12-08
 * Classification: Confidential
 */

import { safeParseInt, safeParseJSON } from '../utils/parsing-utils.js';
import commonConstants from '../constants/common-constants.js';

const {
  INDEXES: { ZERO }
} = commonConstants;

/**
 * Request Data Transfer Object for Record Generation
 * Transforms incoming request data into a standardized format
 * @class
 */
export class RecordGenerationRequestDTO {
  /**
   * Constructor for RecordGenerationRequestDTO
   * @param {Object} data - Raw request data
   */
  constructor(data) {
    this.tenantKey = safeParseInt(data.tenant_key);
    this.orgId = safeParseInt(data.org_id);
    this.incomingInspectionResultsId = safeParseInt(data.incoming_inspection_results_id);
    this.userId = safeParseInt(data.user_id);
    this.roleId = safeParseInt(data.role_id);
    this.authorization = data.authorization;
    this.rbacToken = data.rbac_token;
    this.date = new Date();
  }

  /**
   * Builds request DTO from headers and query parameters
   * Parses the 'data' query parameter (JSON string) and extracts
   * incoming_inspection_results_id
   * @param {Object} rawData - Raw request data (from headers and query params)
   * @returns {Object} Transformed request object with tenantKey, organizationId,
   *                  incomingInspectionResultsId, userId, roleId, authorization,
   *                  rbacToken, and date
   * @author Auto-generated
   * @created 2025-12-08
   * @classification Confidential
   */
  static buildIncomingInspectionRequestDTO(rawData) {
    const parsedData = { ...rawData };

    if (rawData.data) {
      // Parse the JSON string from query parameter
      const dataObject = safeParseJSON(rawData.data, {});

      // Extract incoming_inspection_results_id from parsed data
      if (dataObject && dataObject.incoming_inspection_results_id !== undefined) {
        parsedData.incoming_inspection_results_id = dataObject.incoming_inspection_results_id;
      }
    }

    const instanceObj = new RecordGenerationRequestDTO(parsedData);
    return {
      tenantKey: instanceObj.tenantKey,
      organizationId: instanceObj.orgId,
      incomingInspectionResultsId: instanceObj.incomingInspectionResultsId,
      userId: instanceObj.userId,
      roleId: instanceObj.roleId,
      authorization: instanceObj.authorization,
      rbacToken: instanceObj.rbacToken,
      date: instanceObj.date
    };
  }
}

/**
 * Response Data Transfer Object for Record Generation
 * Transforms database data into API response format
 * @class
 */
export class RecordGenerationResponseDTO {
  /**
   * Transforms inspection data to initiate inspection response format
   * @description Structures data matching the initiate inspection batch response format
   * @param {Array} data - Processed data array with incoming_inspection_per_batch_five already processed
   * @returns {Array} Transformed response data array
   * @author Auto-generated
   * @created 2025-12-08
   * @classification Confidential
   */
  static getIncomingInspectionResponseDTO(data) {
    if (!data || data.length === ZERO) {
      return [];
    }

    return data.map(record => {
      // Extract part information from backward relationship
      const partDetails =
        record.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_goods_inward_detail
          ?.eqms_sanity_check_inspection?.eqms_purchase_order_part_detail || null;
      const partLk = partDetails?.eqms_part_lk || null;
      const sanityCheckInspection =
        record.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_goods_inward_detail
          ?.eqms_sanity_check_inspection || null;
      const goodsInwardDetail =
        record.eqms_incoming_inspection_part_details?.[ZERO]?.eqms_goods_inward_detail || null;

      return {
        initiate_inspection_result_id: record.id || null,
        part_number: partLk?.part_number || null,
        part_description: partLk?.part_description || null,
        safety_critical: partLk?.type || null,
        aql: partLk?.aql || null,
        drawing_number: partLk?.drawing_number || null,
        po_reference_number: partDetails?.eqms_purchase_order?.po_number || null,
        supply_reference_number: sanityCheckInspection?.supply_reference_number || null,
        order_quantity: partDetails?.quantity || null,
        supply_received: sanityCheckInspection?.supply_received || null,
        quantity_received: goodsInwardDetail?.received_quantity || null,
        no_of_batch_received: record.batch_recieved || null,
        unit_per_batch: record.units_per_batch || null,
        unit_test_per_batch: record.units_to_be_tested_per_batch || null,
        inspection_quantity: record.inspection_quantity || null,
        inspected_by: record.fk_eqms_organization_employee_id || null,
        inspection_result: record.fk_eqms_verification_result_lk_id || null,
        inspection_result_verification_result:
          record.eqms_verification_result_lk?.verification_result || null,
        rejection_per_batch: record.rejection_per_batch || null,
        incoming_inspection_per_batch_five: record.incoming_inspection_per_batch_five || []
      };
    });
  }
}
