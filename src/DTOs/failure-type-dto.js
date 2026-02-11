/**
 * File Name: failure-type-dto.js
 * Description: Data Transfer Objects for Failure Type module
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

import { safeParseInt } from '../utils/parsing-utils.js';

/**
 * Request Data Transfer Object for Failure Type
 * Transforms incoming request data into a standardized format
 * @class
 */
export class FailureTypeRequestDTO {
  /**
   * Constructor for FailureTypeRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-18
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.status = data.status;
  }

  /**
   * Transforms data for failure type list request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-18
   * @classification Confidential
   */
  static getFailureTypeListRequestDTO(data) {
    const instanceObj = new FailureTypeRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      status: instanceObj.status ? safeParseInt(instanceObj.status) : null
    };
  }
}

/**
 * Response Data Transfer Object for Failure Type List
 * Transforms database results into API response format
 * @class
 */
export class GetFailureTypeListResponseDTO {
  /**
   * Constructor for GetFailureTypeListResponseDTO
   * @param {Object} data - Raw database result
   * @author Esakkiraja
   * @created 2025-11-18
   * @classification Confidential
   */
  constructor(data) {
    this.failureTypeId = data.id;
    this.failureType = data.failure_type;
    this.status = data.status;
  }

  /**
   * Transforms database results to response format
   * @param {Array} data - Array of database results
   * @returns {Array} Array of transformed response objects
   * @author Esakkiraja
   * @created 2025-11-18
   * @classification Confidential
   */
  static getFailureTypeListResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new GetFailureTypeListResponseDTO(item);
      return {
        failure_type_id: instanceObj.failureTypeId,
        failure_type: instanceObj.failureType,
        status: instanceObj.status
      };
    });
  }
}

