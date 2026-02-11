import { query } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import commonValidator from './common-validator.js';
import partCategoryConstants from '../constants/part-category-constants.js';
import numbers from '../constants/number-constants.js';

/**
 * @confidential
 * Classification : Confidential
 * @author Aruna Swaminathan
 * @created 20-11-2025
 **/

const {
  VALIDATION_FIELDS: {
    PURCHASE_ORDER_ID
  },
  VALIDATION_MESSAGES
} = partCategoryConstants;

const { ZERO } = numbers;

/**
 * @description Validates the fetch part category list request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Array} Array of validation middleware
 * @author Aruna Swaminathan
 * @created 20-11-2025
 */
export const validateFetchPartCategoryList = [
  ...commonValidator.validateHeaders,
  query(PURCHASE_ORDER_ID)
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.PURCHASE_ORDER_ID.REQUIRED)
    .isInt({ gt: ZERO })
    .withMessage(VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

export default {
  validateFetchPartCategoryList
};

