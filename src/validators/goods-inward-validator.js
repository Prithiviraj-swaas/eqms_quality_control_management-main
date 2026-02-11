/**
 * File Name: goods-inward-validator.js
 * Description: Validation rules for Goods Inward API endpoints
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

import {
  validateQueryField,
  validateParamField,
  validateBodyFieldInt,
  validateBodyFieldDate
} from './common-validation-utils.js';
import { body } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import goodsInwardConstants from '../constants/goods-inward-constants.js';
import commonConstants from '../constants/common-constants.js';

const {
  VALIDATION_FIELDS: {
    GOODS_INWARD_ID,
    PURCHASE_ORDER_ID,
    SANITY_CHECK_INSPECTION_ID,
    RECEIVED_DATE,
    GOODS_INWARD_DETAILS,
    GOODS_INWARD_DETAILS_ID,
    PURCHASE_ORDER_PART_DETAIL_ID,
    RECEIVED_QUANTITY,
    STATUS_ID
  },
  VALIDATION_MESSAGES
} = goodsInwardConstants;

const {
  VALIDATION_DEFAULTS: { IS_OPTIONAL, IS_REQUIRED }
} = commonConstants;

/**
 * Validation middleware for goods inward list endpoint
 * @type {Array} Array of express-validator middleware
 * @author Venkata Surya
 * @created 2025-10-29
 * @classification Confidential
 */
export const validateGoodsInwardList = [
  validateQueryField(STATUS_ID, VALIDATION_MESSAGES.STATUS_ID.INVALID, IS_OPTIONAL),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Validation middleware for fetching goods inward by ID endpoint
 * @type {Array} Array of express-validator middleware
 * @author Venkata Surya
 * @created 2025-10-29
 * @classification Confidential
 */
export const validateGoodsInwardByIdFetch = [
  validateParamField(GOODS_INWARD_ID, VALIDATION_MESSAGES.GOODS_INWARD_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Validation middleware for goods inward upsert endpoint
 * @type {Array} Array of express-validator middleware
 * @author Venkata Surya
 * @created 2025-10-29
 * @classification Confidential
 */
export const validateGoodsInwardUpsert = [
  validateBodyFieldInt(GOODS_INWARD_ID, VALIDATION_MESSAGES.GOODS_INWARD_ID.INVALID, IS_OPTIONAL),
  validateBodyFieldInt(
    PURCHASE_ORDER_ID,
    VALIDATION_MESSAGES.PURCHASE_ORDER_ID.INVALID,
    IS_REQUIRED
  ),
  validateBodyFieldInt(STATUS_ID, VALIDATION_MESSAGES.STATUS_ID.INVALID, IS_REQUIRED),
  validateBodyFieldDate(RECEIVED_DATE, VALIDATION_MESSAGES.RECEIVED_DATE.INVALID, IS_REQUIRED),
  body(GOODS_INWARD_DETAILS)
    .isArray()
    .withMessage(VALIDATION_MESSAGES.GOODS_INWARD_DETAILS.INVALID),
  body(`${GOODS_INWARD_DETAILS}.*.${GOODS_INWARD_DETAILS_ID}`)
    .optional()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.GOODS_INWARD_DETAILS_ID.INVALID),
  body(`${GOODS_INWARD_DETAILS}.*.${SANITY_CHECK_INSPECTION_ID}`)
    .notEmpty()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.SANITY_CHECK_INSPECTION_ID.INVALID),
  body(`${GOODS_INWARD_DETAILS}.*.${RECEIVED_QUANTITY}`)
    .notEmpty()
    .isInt()
    .withMessage(VALIDATION_MESSAGES.RECEIVED_QUANTITY.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Validation middleware for goods inward delete (soft delete) endpoint
 * @type {Array} Array of express-validator middleware
 */
export const validateGoodsInwardDelete = [
  validateParamField(GOODS_INWARD_ID, VALIDATION_MESSAGES.GOODS_INWARD_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];
