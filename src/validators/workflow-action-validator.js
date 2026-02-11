import { body } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import workflowActionConstants from '../constants/workflow-action-constants.js';
import numbers from '../constants/number-constants.js';

const {
  VALIDATION_FIELDS: { CONTEXT_ID, MENU_ID, TASK_ID },
  VALIDATION_MESSAGES
} = workflowActionConstants;

const validateIntBodyField = (field, errorMsg) => {
  return body(field).trim().isInt().withMessage(errorMsg);
};

/**
 * @description Validator function for optional integer fields
 * @param {string} field - The field name to validate
 * @param {string} errorMsg - The error message to display
 * @returns {Function} - Express validator function
 * @author Venkata Surya
 * @created 15-10-2025
 * @confidential
 */
const validateOptionalIntBodyField = (field, errorMsg) => {
  return body(field)
    .optional()
    .isInt({ min: 1, max: numbers.MAX_INT })
    .withMessage(errorMsg);
};

const validateIntArrayBodyField = (field, errorMsg) => {
  return body(field)
    .isArray({ min: 1 })
    .withMessage('CONTEXT_ID must be an array with at least one element')
    .custom(value => {
      if (!Array.isArray(value)) {
        throw new Error('CONTEXT_ID must be an array');
      }

      /**
       * Function Name: for
       * Classification : Confidential
       * Description: Validator function for for
       * Author: Esakkiraja
       * Created Date: 14-08-2025
       */
      for (let i = 0; i < value.length; i++) {
        const num = Number(value[i]);

        if (!Number.isInteger(num) || num <= 0 || num > numbers.MAX_INT) {
          throw new Error(
            `CONTEXT_ID array element at index ${i} must be a positive integer ` +
            `within safe range (1 to ${numbers.MAX_INT})`
          );
        }
      }
      return true;
    })
    .withMessage(errorMsg);
};

export const validateWorkflowDocumentGeneration = [
  validateIntArrayBodyField(CONTEXT_ID, VALIDATION_MESSAGES.CONTEXT_ID.INVALID),
  validateIntBodyField(MENU_ID, VALIDATION_MESSAGES.MENU_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

export const validateWorkflowUpdateTransition = [
  validateOptionalIntBodyField(TASK_ID, VALIDATION_MESSAGES.TASK_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];