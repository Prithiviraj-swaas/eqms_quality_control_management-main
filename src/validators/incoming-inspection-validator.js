/**
 * File Name: incoming-inspection-validator.js
 * Description: Validation rules for Incoming Inspection API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import { validateParamField } from './common-validation-utils.js';
import processValidationErrors from './validation-error-processor.js';
import incomingInspectionConstants from '../constants/incoming-inspection-constants.js';

const {
  VALIDATION_FIELDS: { PURCHASE_ORDER_ID },
  VALIDATION_MESSAGES
} = incomingInspectionConstants;

/**
 * Validation middleware for fetching incoming inspection by ID endpoint
 * @type {Array<import('express').RequestHandler>} Array of express-validator middleware
 * @classification Confidential
 */
export const validateIncomingInspectionByPurchaseOrderIdFetch = [
  validateParamField(
    PURCHASE_ORDER_ID,
    VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID
  ),
  (req, res, next) => processValidationErrors(req, res, next)
];
