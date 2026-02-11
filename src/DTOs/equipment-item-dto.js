/**
 * File Name: equipment-item-dto.js
 * Description: Data Transfer Objects for Equipment Item module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';

/**
 * Request Data Transfer Object for Equipment Item
 * Transforms incoming request data into a standardized format
 * @class
 */
export class EquipmentItemRequestDTO {
  /**
   * Constructor for EquipmentItemRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.equipmentId = data.equipment_id;
    this.status = data.status;
  }

  /**
   * Transforms data for equipment item list request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  static getEquipmentItemListRequestDTO(data) {
    const instanceObj = new EquipmentItemRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      equipmentId: instanceObj.equipmentId
        ? safeParseInt(instanceObj.equipmentId)
        : null,
      status: instanceObj.status ? safeParseInt(instanceObj.status) : null
    };
  }
}

/**
 * Response Data Transfer Object for Equipment Item List
 * Transforms database results into API response format
 * @class
 */
export class GetEquipmentItemListResponseDTO {
  /**
   * Constructor for GetEquipmentItemListResponseDTO
   * @param {Object} data - Raw database result
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  constructor(data) {
    this.equipmentItemId = data.id;
    this.equipmentItem = data.equipment_item;
    this.status = data.status;
  }

  /**
   * Transforms database results to response format
   * @param {Array} data - Array of database results
   * @returns {Array} Array of transformed response objects
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  static getEquipmentItemListResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new GetEquipmentItemListResponseDTO(item);
      return {
        equipment_item_id: instanceObj.equipmentItemId,
        equipment_item: instanceObj.equipmentItem,
        status: instanceObj.status
      };
    });
  }
}
