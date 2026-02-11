/**
 * File Name: sanity-check-inspection-validator.js
 * Description: Validation middleware for sanity check inspection endpoints
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */

import { param, body, query } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import sanityCheckInspectionConstants from '../constants/sanity-check-inspection-constants.js';

const {
  VALIDATION_FIELDS: {
    SANITY_CHECK_INSPECTION_ID,
    PART_DETAIL_ID,
    PURCHASE_ORDER_ID,
    VENDOR_ID,
    SPECIFICATIONS,
    SUPPLY_REFERENCE_NO,
    SUPPLY_RECEIVED,
    STATUS,
    WORKFLOW_STATUS
  },
  VALIDATION_MESSAGES,
  WORKFLOW_STATUS_VALUES
} = sanityCheckInspectionConstants;

/**
 * Validates parameter field as integer
 * @param {string} field - Field name to validate
 * @param {string} errorMsg - Error message to return
 * @returns {import('express-validator').ValidationChain} Validation chain
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */
const validateParamField = (field, errorMsg) => {
  return param(field).trim().isInt().withMessage(errorMsg);
};

/**
 * Validates query field
 * @param {string} field - Field name to validate
 * @param {string} errorMsg - Error message to return
 * @param {boolean} isRequired - Whether field is required
 * @returns {import('express-validator').ValidationChain} Validation chain
 * @author Aruna Swaminathan
 * @created 12-11-2025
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
 * Validates body field
 * @param {string} field - Field name to validate
 * @param {string} errorMsg - Error message to return
 * @param {boolean} isRequired - Whether field is required
 * @returns {import('express-validator').ValidationChain} Validation chain
 * @author Aruna Swaminathan
 * @created 12-11-2025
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
 * Validates workflow_status field
 * @param {string} errorMsg - Error message to return
 * @returns {import('express-validator').ValidationChain} Validation chain
 * @author Aruna Swaminathan
 * @created 23-01-2026
 * @classification Confidential
 */
const validateWorkflowStatus = errorMsg => {
  const allowedValues = [
    WORKFLOW_STATUS_VALUES.APPROVED,
    WORKFLOW_STATUS_VALUES.REJECTED,
    WORKFLOW_STATUS_VALUES.APPROVED_REJECTED,
    WORKFLOW_STATUS_VALUES.REJECTED_APPROVED
  ];

  return query(WORKFLOW_STATUS)
    .optional()
    .custom(value => {
      const normalizedValue = value.toLowerCase().trim();
      if (!allowedValues.includes(normalizedValue)) {
        throw new Error(errorMsg);
      }
      return true;
    })
    .withMessage(errorMsg);
};

/**
 * Middleware: Validates query parameters for fetching sanity check inspection list
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Ensures optional filters are valid
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */
export const validateSanityCheckInspectionList = [
  validateQueryField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, false),
  validateQueryField(PURCHASE_ORDER_ID, VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID, false),
  validateQueryField(PART_DETAIL_ID, VALIDATION_MESSAGES.PART_DETAIL_ID.INVALID, false),
  validateQueryField(VENDOR_ID, VALIDATION_MESSAGES.VENDOR_ID.INVALID, false),
  validateWorkflowStatus(VALIDATION_MESSAGES.WORKFLOW_STATUS.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Middleware: Validates query parameters for fetching sanity check inspection by ID
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Ensures optional filters are valid
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */
export const validateSanityCheckInspectionByIdFetch = [
  validateQueryField(
    SANITY_CHECK_INSPECTION_ID,
    VALIDATION_MESSAGES.SANITY_CHECK_INSPECTION_ID.INVALID,
    false
  ),
  validateQueryField(PURCHASE_ORDER_ID, VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID, false),
  validateQueryField(PART_DETAIL_ID, VALIDATION_MESSAGES.PART_DETAIL_ID.INVALID, false),
  validateWorkflowStatus(VALIDATION_MESSAGES.WORKFLOW_STATUS.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Middleware: Validates request body for upserting sanity check inspection
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Ensures required fields are present and valid
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */
export const validateSanityCheckInspectionUpsert = [
  validateBodyField(PART_DETAIL_ID, VALIDATION_MESSAGES.PART_DETAIL_ID.REQUIRED),
  validateBodyField(SPECIFICATIONS, VALIDATION_MESSAGES.SPECIFICATIONS.REQUIRED),
  validateBodyField(SUPPLY_REFERENCE_NO, VALIDATION_MESSAGES.SUPPLY_REFERENCE_NO.REQUIRED),
  validateBodyField(SUPPLY_RECEIVED, VALIDATION_MESSAGES.SUPPLY_RECEIVED.REQUIRED),
  validateBodyField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, false),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Middleware: Validates parameter for deleting sanity check inspection
 * @constant
 * @type {Array<import('express').RequestHandler>}
 * @description Ensures sanity_check_inspection_id is valid integer
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */
export const validateSanityCheckInspectionDelete = [
  validateParamField(
    SANITY_CHECK_INSPECTION_ID,
    VALIDATION_MESSAGES.SANITY_CHECK_INSPECTION_ID.INVALID
  ),
  (req, res, next) => processValidationErrors(req, res, next)
];
