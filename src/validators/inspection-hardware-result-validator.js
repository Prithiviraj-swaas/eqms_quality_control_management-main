/**
 * File Name: inspection-hardware-result-validator.js
 * Description: Validation rules for Inspection Hardware Result API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-11-14
 * @classification Confidential
 */

import { body, param } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import inspectionHardwareResultConstants from '../constants/inspection-hardware-result-constants.js';

const {
  VALIDATION_FIELDS: {
    INSPECTION_HARDWARE_RESULT_ID,
    READING_MONITOR,
    CAUSE_STAGE,
    FAILURE_TYPE_ID,
    RESULT_ID
  },
  VALIDATION_MESSAGES
} = inspectionHardwareResultConstants;

/**
 * @description Validation middleware for inspection hardware result fetch by ID endpoint
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
export const validateInspectionHardwareResultFetchById = [
  param(INSPECTION_HARDWARE_RESULT_ID)
    .trim()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.INSPECTION_HARDWARE_RESULT_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * @description Validation middleware for single inspection hardware result upsert endpoint
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
export const validateInspectionHardwareResultUpsert = [
  body(INSPECTION_HARDWARE_RESULT_ID)
    .optional()
    .trim()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.INSPECTION_HARDWARE_RESULT_ID.INVALID),
  body(READING_MONITOR)
    .notEmpty()
    .trim()
    .withMessage(VALIDATION_MESSAGES.READING_MONITOR.REQUIRED),
  body(CAUSE_STAGE)
    .notEmpty()
    .trim()
    .withMessage(VALIDATION_MESSAGES.CAUSE_STAGE.REQUIRED),
  body(FAILURE_TYPE_ID)
    .notEmpty()
    .trim()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.FAILURE_TYPE_ID.INVALID),
  body(RESULT_ID)
    .notEmpty()
    .trim()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.RESULT_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];
