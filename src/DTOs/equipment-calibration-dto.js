/**
 * File Name: equipment-calibration-dto.js
 * Description: Data Transfer Objects for Equipment Calibration module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */
import { safeParseInt } from '../utils/parsing-utils.js';
import commonConstants from '../constants/common-constants.js';
const {
  INDEXES: { ZERO }
} = commonConstants;
/**
 * Request Data Transfer Object for Equipment Calibration
 * Transforms incoming request data into a standardized format
 * @class
 */
export class EquipmentCalibrationRequestDTO {
  /**
   * Constructor for EquipmentCalibrationRequestDTO
   * @param {Object} data - Raw request data
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  constructor(data) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.equipmentItemId = data.equipment_item_id;
    this.status = data.status;
  }

  /**
   * Transforms data for equipment calibration list request
   * @param {Object} data - Raw request data
   * @returns {Object} Transformed request object
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  static getEquipmentCalibrationListRequestDTO(data) {
    const instanceObj = new EquipmentCalibrationRequestDTO(data);
    return {
      tenantKey: safeParseInt(instanceObj.tenantKey),
      organizationId: safeParseInt(instanceObj.organizationId),
      equipmentItemId: instanceObj.equipmentItemId
        ? safeParseInt(instanceObj.equipmentItemId)
        : null,
      status: instanceObj.status ? safeParseInt(instanceObj.status) : null
    };
  }
}

/**
 * Response Data Transfer Object for Equipment Calibration List
 * Transforms database results into API response format
 * @class
 */
export class GetEquipmentCalibrationListResponseDTO {
  /**
   * Constructor for GetEquipmentCalibrationListResponseDTO
   * @param {Object} data - Raw database result
   * @author Esakkiraja
   * @created 2025-11-17
   * @classification Confidential
   */
  constructor(data) {
    this.equipmentCalibrationId = data.id;
    this.calibrationStatus = data.calibration_status;
    this.calibrationDate = data.calibration_date;
    this.calibrationDueDate = data.calibration_due_date;
    this.documentId = data.fk_eqms_file_id;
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
  static getEquipmentCalibrationListResponseDTO(data) {
    return data.map((item) => {
      const instanceObj = new GetEquipmentCalibrationListResponseDTO(item);

      // Format dates to YYYY-MM-DD
      const formatDate = (date) => {
        if (!date) return null;
        const d = new Date(date);
        return d.toISOString().split('T')[ZERO];
      };

      return {
        equipment_calibration_id: safeParseInt(
          instanceObj.equipmentCalibrationId
        ),
        calibration_status: instanceObj.calibrationStatus,
        calibration_date: formatDate(instanceObj.calibrationDate),
        calibration_due_date: formatDate(instanceObj.calibrationDueDate),
        document_id: safeParseInt(instanceObj.documentId),
        status: instanceObj.status
      };
    });
  }
}
