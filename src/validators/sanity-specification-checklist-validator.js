/**
 * File Name: sanity-specification-checklist-validator.js
 * Description: Validation rules for Sanity Specification Checklist API endpoints
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */

import { body } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import sanitySpecChecklistConstants from '../constants/sanity-specification-checklist-constants.js';
import commonConstants from '../constants/common-constants.js';
import {
  validateParamField,
  validateQueryField,
  validateBodyFieldInt
} from './common-validation-utils.js';

const {
  VALIDATION_FIELDS: {
    PURCHASE_ORDER_ID,
    sanity_specification_checklist_id,
    STATUS,
    SPECIFICATION
  },
  VALIDATION_MESSAGES
} = sanitySpecChecklistConstants;

const {
  VALIDATION_DEFAULTS: { IS_OPTIONAL }
} = commonConstants;

/**
 * @description Validation middleware for sanity spec checklist list endpoint
 * @type {Array} Array of express-validator middleware
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
export const validateSanitySpecChecklistListFetch = [
  validateQueryField(PURCHASE_ORDER_ID, VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID, IS_OPTIONAL),
  validateQueryField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, IS_OPTIONAL),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * @description Validation middleware for fetching sanity spec checklist by ID endpoint
 * @type {Array} Array of express-validator middleware
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
export const validateSanitySpecChecklistByIdFetch = [
  validateParamField(PURCHASE_ORDER_ID, VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * @description Validation middleware for sanity spec checklist upsert endpoint
 * @type {Array} Array of express-validator middleware
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
export const validateSanitySpecChecklistUpsert = [
  validateBodyFieldInt(PURCHASE_ORDER_ID, VALIDATION_MESSAGES.PURCHASE_ORDER_ID.REQUIRED),
  // specification must be a non-empty array
  body(SPECIFICATION).isArray({ min: 1 }).withMessage(VALIDATION_MESSAGES.SPECIFICATION.REQUIRED),
  // Specification text validation
  body(`${SPECIFICATION}.*.specification`)
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.SPECIFICATION_TEXT.REQUIRED),
  // Specification display order validation
  body(`${SPECIFICATION}.*.specification_display_order`)
    .isInt({ min: 1 })
    .withMessage(VALIDATION_MESSAGES.SPECIFICATION_DISPLAY_ORDER.INVALID),
  // Optional status_id validation per specification
  body(`${SPECIFICATION}.*.status_id`)
    .optional()
    .isInt({ min: 1, max: 2 })
    .withMessage(VALIDATION_MESSAGES.STATUS_ID.INVALID),
  // is_new_group flag validation
  body(`${SPECIFICATION}.*.is_new_group`)
    .optional()
    .isIn(['true', 'false', true, false])
    .withMessage(VALIDATION_MESSAGES.IS_NEW_GROUP.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * @description Validation middleware for sanity spec checklist group dropdown endpoint
 * @type {Array} Array of express-validator middleware
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */
export const validateSanitySpecChecklistGroupDropdownFetch = [
  validateQueryField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, IS_OPTIONAL),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * @description Validation for delete sanity spec checklist
 */
export const validateSanitySpecChecklistDelete = [
  validateParamField(
    sanity_specification_checklist_id,
    VALIDATION_MESSAGES.sanity_specification_checklist_id.INVALID
  ),
  (req, res, next) => processValidationErrors(req, res, next)
];
