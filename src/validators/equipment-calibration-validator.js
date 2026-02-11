/**
 * File Name: equipment-calibration-validator.js
 * Description: Validation rules for Equipment Calibration API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import { validateQueryField } from './common-validation-utils.js';
import processValidationErrors from './validation-error-processor.js';
import equipmentCalibrationConstants from '../constants/equipment-calibration-constants.js';
import commonConstants from '../constants/common-constants.js';

const {
  VALIDATION_FIELDS: { EQUIPMENT_CALIBRATION_ID, EQUIPMENT_ITEM_ID, STATUS },
  VALIDATION_MESSAGES
} = equipmentCalibrationConstants;

const {
  VALIDATION_DEFAULTS: { IS_OPTIONAL }
} = commonConstants;

/**
 * Validation middleware for equipment calibration list endpoint
 * All query parameters are optional
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-17
 * @classification Confidential
 */
export const validateEquipmentCalibrationList = [
  validateQueryField(
    EQUIPMENT_CALIBRATION_ID,
    VALIDATION_MESSAGES.EQUIPMENT_CALIBRATION_ID.INVALID,
    IS_OPTIONAL
  ),
  validateQueryField(
    EQUIPMENT_ITEM_ID,
    VALIDATION_MESSAGES.EQUIPMENT_ITEM_ID.INVALID,
    IS_OPTIONAL
  ),
  validateQueryField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, IS_OPTIONAL),
  (req, res, next) => processValidationErrors(req, res, next)
];

