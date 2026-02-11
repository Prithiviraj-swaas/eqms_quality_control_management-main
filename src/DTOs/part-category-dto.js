/**
 * @confidential
 * Classification : Confidential
 * @author Aruna Swaminathan
 * @created 20-11-2025
 **/

/**
 * Request Data Transfer Object for Part Category
 * @class PartCategoryRequestDTO
 * @author Aruna Swaminathan
 * @created 20-11-2025
 */
class PartCategoryRequestDTO {
  /**
   * @description Constructor for PartCategoryRequestDTO
   * @param {Object} data - Request data
   * @author Aruna Swaminathan
   * @created 20-11-2025
   */
  constructor(data = {}) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.purchaseOrderId = data.purchase_order_id;
  }

  /**
   * @description Creates request DTO for fetching part category list
   * @param {Object} data - Request data containing headers and query parameters
   * @returns {Object} Formatted request object
   * @author Aruna Swaminathan
   * @created 20-11-2025
   */
  static fetchListRequest(data) {
    const instanceObj = new PartCategoryRequestDTO(data);
    return {
      tenantKey: Number(instanceObj.tenantKey),
      organizationId: Number(instanceObj.organizationId),
      purchaseOrderId: Number(instanceObj.purchaseOrderId)
    };
  }
}

/**
 * Response Data Transfer Object for Part Category
 * @class PartCategoryResponseDTO
 * @author Aruna Swaminathan
 * @created 20-11-2025
 */
class PartCategoryResponseDTO {
  /**
   * @description Formats the list response for part categories
   * @description Maps the part category records to the response format
   * @param {Array} records - Array of distinct part category records
   * @returns {Array} Formatted response array
   * @author Aruna Swaminathan
   * @created 20-11-2025
   */
  static getListResponse(records = []) {
    if (!Array.isArray(records) || records.length === 0) {
      return [];
    }

    // Map the records to response format
    return records.map(category => ({
      part_category_id: category.id,
      part_category_name: category.part_category_name || null,
      status: category.status || null
    }));
  }
}

export { PartCategoryRequestDTO, PartCategoryResponseDTO };


