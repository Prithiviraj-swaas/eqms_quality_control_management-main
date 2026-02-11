/**
 * File Name: failure-type-validator.js
 * Description: Validation rules for Failure Type API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

import { validateQueryField } from './common-validation-utils.js';
import processValidationErrors from './validation-error-processor.js';
import failureTypeConstants from '../constants/failure-type-constants.js';
import commonConstants from '../constants/common-constants.js';

const {
  VALIDATION_FIELDS: { STATUS },
  VALIDATION_MESSAGES
} = failureTypeConstants;

const {
  VALIDATION_DEFAULTS: { IS_OPTIONAL }
} = commonConstants;

/**
 * Validation middleware for failure type list endpoint
 * Status query parameter is optional
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-18
 * @classification Confidential
 */
export const validateFailureTypeList = [
  validateQueryField(STATUS, VALIDATION_MESSAGES.STATUS.INVALID, IS_OPTIONAL),
  (req, res, next) => processValidationErrors(req, res, next)
];

