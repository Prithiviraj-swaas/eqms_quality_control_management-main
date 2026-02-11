/**
 * File Name: common-validation-utils.js
 * Description: Common validation utility functions to eliminate code duplication
 * Author: Esakkiraja
 * Created Date: 2025-01-17
 * Classification: Confidential
 */

import { param, body, query } from 'express-validator';
import commonConstants from '../constants/common-constants.js';

const {
  VALIDATION_DEFAULTS: { IS_REQUIRED, IS_OPTIONAL }
} = commonConstants;

/**
 * Validates a URL parameter field
 * @param {string} field - The parameter field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateParamField = (field, errorMsg) => {
  return param(field).trim().isInt().withMessage(errorMsg);
};

/**
 * Validates a request body field
 * @param {string} field - The body field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {boolean} [isRequired=IS_REQUIRED] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateBodyField = (
  field,
  errorMsg,
  isRequired = IS_REQUIRED
) => {
  const validator = body(field).trim().escape();
  if (isRequired) {
    return validator.notEmpty().withMessage(errorMsg);
  }
  return validator.optional();
};

/**
 * Validates a query parameter field
 * @param {string} field - The query field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {boolean} [isRequired=IS_REQUIRED] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateQueryField = (
  field,
  errorMsg,
  isRequired = IS_REQUIRED
) => {
  const validator = query(field);
  if (isRequired) {
    return validator.notEmpty().withMessage(errorMsg);
  }
  return validator.optional();
};

/**
 * Validates a query parameter field with integer validation
 * @param {string} field - The query field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {boolean} [isRequired=IS_OPTIONAL] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateQueryFieldInt = (
  field,
  errorMsg,
  isRequired = IS_OPTIONAL
) => {
  const validator = query(field).trim();
  if (isRequired) {
    return validator.notEmpty().isInt().withMessage(errorMsg);
  }
  return validator.optional().isInt().withMessage(errorMsg);
};

/**
 * Validates a body field with integer validation
 * @param {string} field - The body field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {boolean} [isRequired=IS_REQUIRED] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateBodyFieldInt = (
  field,
  errorMsg,
  isRequired = IS_REQUIRED
) => {
  const validator = body(field);
  if (isRequired) {
    return validator.notEmpty().isInt().withMessage(errorMsg);
  }
  return validator.optional().isInt().withMessage(errorMsg);
};

/**
 * Validates a body field with ISO8601 date validation
 * @param {string} field - The body field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {boolean} [isRequired=IS_REQUIRED] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateBodyFieldDate = (
  field,
  errorMsg,
  isRequired = IS_REQUIRED
) => {
  const validator = body(field);
  if (isRequired) {
    return validator.notEmpty().isISO8601().withMessage(errorMsg);
  }
  return validator.optional().isISO8601().withMessage(errorMsg);
};

/**
 * Validates a body field with JSON validation
 * @param {string} field - The body field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {boolean} [isRequired=IS_REQUIRED] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateBodyFieldJSON = (
  field,
  errorMsg,
  isRequired = IS_REQUIRED
) => {
  const validator = body(field);
  if (isRequired) {
    return validator.notEmpty().isJSON().withMessage(errorMsg);
  }
  return validator.optional().isJSON().withMessage(errorMsg);
};

/**
 * Validates a body field with length constraints
 * @param {string} field - The body field name
 * @param {string} errorMsg - The error message to display on validation failure
 * @param {Object} lengthOptions - Length validation options {min, max}
 * @param {boolean} [isRequired=IS_REQUIRED] - Whether the field is required
 * @returns {Object} Express validator middleware
 * @author Esakkiraja
 * @since 2025-10-13
 * @classification Confidential
 */
export const validateBodyFieldLength = (
  field,
  errorMsg,
  lengthOptions,
  isRequired = IS_REQUIRED
) => {
  const validator = body(field);
  if (isRequired) {
    return validator.notEmpty().isLength(lengthOptions).withMessage(errorMsg);
  }
  return validator.optional().isLength(lengthOptions).withMessage(errorMsg);
};
