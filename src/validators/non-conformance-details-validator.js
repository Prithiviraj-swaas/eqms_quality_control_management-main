/**
 * File Name: non-conformance-details-validator.js
 * Description: Validation middleware for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

import { param, body, query } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import nonConformanceDetailsConstants from '../constants/non-conformance-details-constants.js';

const {
  VALIDATION_FIELDS: {
    INSPECTION_RESULT_ID,
    INSPECTION_PART_DETAILS_ID,
    NON_CONFORMANCE_DETAILS_ID,
    DEFECT_DETAILS,
    ACTION_PLAN_ID,
    RETURN_DETAILS,
    DISPOSAL_INFORMATION,
    SCRAP_DESCRIPTION,
    EMPLOYEE_ID,
    REWORK_INSTRUCTION,
    STATUS
  },
  VALIDATION_MESSAGES
} = nonConformanceDetailsConstants;

/**
 * Helper function to validate param fields
 * @param {string} field - Field name to validate
 * @param {string} errorMsg - Error message to display
 * @returns {Object} Validation chain
 * @author Venkata Surya
 * @created 2025-11-12
 * @classification Confidential
 */
const validateParamField = (field, errorMsg) => {
  return param(field).trim().isInt().withMessage(errorMsg);
};

/**
 * Helper function to validate body fields
 * @param {string} field - Field name to validate
 * @param {string} errorMsg - Error message to display
 * @param {boolean} isRequired - Whether field is required
 * @returns {Object} Validation chain
 * @author Venkata Surya
 * @created 2025-11-12
 * @classification Confidential
 */
const validateBodyField = (field, errorMsg, isRequired = true) => {
  const validator = body(field);
  if (isRequired) {
    return validator.notEmpty().withMessage(errorMsg);
  }
  return validator.optional();
};

/**
 * Helper function to validate query fields
 * @param {string} field - Field name to validate
 * @param {string} errorMsg - Error message to display
 * @param {boolean} isRequired - Whether field is required
 * @returns {Object} Validation chain
 * @author Venkata Surya
 * @created 2025-11-12
 * @classification Confidential
 */
const validateQueryField = (field, errorMsg, isRequired = true) => {
  const validator = query(field);
  if (isRequired) {
    return validator.notEmpty().withMessage(errorMsg);
  }
  return validator.optional();
};

/**
 * Middleware: Validates query parameters for fetching non-conformance details list
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Ensures optional status parameter is valid
 * @author Venkata Surya
 * @since 2025-11-12
 * @classification Confidential
 */
export const validateNonConformanceDetailsList = [
  validateQueryField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, false),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Middleware: Validates param and query for fetching non-conformance details
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Ensures inspection_result_id is valid and optional
 * non_conformance_details_id query
 * @author Venkata Surya
 * @since 2025-11-12
 * @classification Confidential
 */
export const validateNonConformanceDetailsByIdFetch = [
  validateParamField(
    INSPECTION_RESULT_ID,
    VALIDATION_MESSAGES.INSPECTION_RESULT_ID.INVALID
  ),
  validateQueryField(
    NON_CONFORMANCE_DETAILS_ID,
    VALIDATION_MESSAGES.NON_CONFORMANCE_DETAILS_ID.INVALID,
    false
  ),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Middleware: Validates body for upserting non-conformance details
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Validates all required and optional fields for upsert operation
 * @author Venkata Surya
 * @since 2025-11-12
 * @classification Confidential
 */
export const validateNonConformanceDetailsUpsert = [
  validateBodyField(
    INSPECTION_RESULT_ID,
    VALIDATION_MESSAGES.INSPECTION_RESULT_ID.REQUIRED
  ),
  validateBodyField(
    DEFECT_DETAILS,
    VALIDATION_MESSAGES.DEFECT_DETAILS.REQUIRED
  ),
  validateBodyField(
    NON_CONFORMANCE_DETAILS_ID,
    VALIDATION_MESSAGES.NON_CONFORMANCE_DETAILS_ID.INVALID,
    false
  ),
  validateBodyField(
    ACTION_PLAN_ID,
    VALIDATION_MESSAGES.ACTION_PLAN_ID.REQUIRED
  ),
  validateBodyField(
    RETURN_DETAILS,
    VALIDATION_MESSAGES.RETURN_DETAILS.INVALID,
    false
  ),
  validateBodyField(
    DISPOSAL_INFORMATION,
    VALIDATION_MESSAGES.DISPOSAL_INFORMATION.INVALID,
    false
  ),
  validateBodyField(
    SCRAP_DESCRIPTION,
    VALIDATION_MESSAGES.SCRAP_DESCRIPTION.INVALID,
    false
  ),
  validateBodyField(
    EMPLOYEE_ID,
    VALIDATION_MESSAGES.EMPLOYEE_ID.INVALID,
    false
  ),
  validateBodyField(
    REWORK_INSTRUCTION,
    VALIDATION_MESSAGES.REWORK_INSTRUCTION.INVALID,
    false
  ),
  validateBodyField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, false),
  (req, res, next) => processValidationErrors(req, res, next)
];


