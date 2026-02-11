/**
 * File Name: inspection-specification-validator.js
 * Description: Validation rules for Inspection Specification API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * @classification Confidential
 */

import { query } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import inspectionSpecificationConstants from '../constants/inspection-specification-constants.js';
import {
  validateParamField,
} from './common-validation-utils.js';

const {
  VALIDATION_FIELDS: {
    GOODS_INWARD_DETAIL_ID,
    TYPE,
  },
  VALIDATION_MESSAGES,
  TYPE_VALUES
} = inspectionSpecificationConstants;

/**
 * @description Validation middleware for inspection specification by goods inward detail ID endpoint
 * @type {Array} Array of express-validator middleware
 * @author Esakkiraja
 * @created 2025-11-14
 * @classification Confidential
 */
export const validateInspectionSpecificationByGoodsInwardDetailId = [
  validateParamField(
    GOODS_INWARD_DETAIL_ID,
    VALIDATION_MESSAGES.GOODS_INWARD_DETAIL_ID.INVALID
  ),
  query(TYPE)
    .optional()
    .trim()
    .isIn([TYPE_VALUES.HARDWARE, TYPE_VALUES.SOFTWARE, TYPE_VALUES.BOTH])
    .withMessage(VALIDATION_MESSAGES.TYPE.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];
