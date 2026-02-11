/**
 * @description Validation rules for Inspection Software Result API endpoints
 * @file inspection-software-result-validator.js
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */

import { body } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import inspectionSoftwareResultConstants from '../constants/inspection-software-result-constants.js';
import { validateParamField } from './common-validation-utils.js';

const {
  VALIDATION_FIELDS: {
    INSPECTION_SOFTWARE_RESULT_ID,
    RESULT_ID,
    ACTUAL_OUTPUT
  },
  VALIDATION_MESSAGES
} = inspectionSoftwareResultConstants;

/**
 * @description Validation middleware for inspection software result fetch by ID endpoint
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
export const validateInspectionSoftwareResultById = [
  validateParamField(
    INSPECTION_SOFTWARE_RESULT_ID,
    VALIDATION_MESSAGES.INSPECTION_SOFTWARE_RESULT_ID.INVALID
  ),
  (req, res, next) => processValidationErrors(req, res, next)
];
/**
 * @description Validation middleware for inspection software result upsert endpoint
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
export const validateInspectionSoftwareResultUpsert = [
  body(INSPECTION_SOFTWARE_RESULT_ID)
    .optional()
    .notEmpty()
    .trim()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.INSPECTION_SOFTWARE_RESULT_ID.INVALID),
  body(RESULT_ID)
    .notEmpty()
    .trim()
    .withMessage(VALIDATION_MESSAGES.RESULT_ID.INVALID),
  body(ACTUAL_OUTPUT)
    .notEmpty()
    .trim()
    .withMessage(VALIDATION_MESSAGES.ACTUAL_OUTPUT.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];
