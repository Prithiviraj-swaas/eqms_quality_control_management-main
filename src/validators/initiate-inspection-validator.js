/**
 * File Name: initiate-inspection-validator.js
 * Description: Validation rules for Initiate Inspection API endpoints
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * Classification: Confidential
 */

import {
  validateBodyFieldInt,
  validateQueryField,
  validateParamField
} from './common-validation-utils.js';
import processValidationErrors from './validation-error-processor.js';
import initiateInspectionConstants from '../constants/initiate-inspection-constants.js';
import commonConstants from '../constants/common-constants.js';

const {
  VALIDATION_FIELDS: {
    GOODS_INWARD_DETAIL_ID,
    REJECTION_PER_BATCH,
    REJECTION_CONFIRMATION
  },
  VALIDATION_MESSAGES
} = initiateInspectionConstants;

const {
  VALIDATION_DEFAULTS: { IS_REQUIRED, IS_OPTIONAL }
} = commonConstants;

/**
 * Validation middleware for upsert initiate inspection endpoint
 * @type {Array<import('express').RequestHandler>} Array of express-validator middleware
 * @classification Confidential
 */
export const validateUpsertInitiateInspection = [
  validateBodyFieldInt(
    REJECTION_PER_BATCH,
    VALIDATION_MESSAGES.REJECTION_PER_BATCH.INVALID,
    IS_OPTIONAL
  ),
  validateBodyFieldInt(
    REJECTION_CONFIRMATION,
    VALIDATION_MESSAGES.REJECTION_CONFIRMATION.INVALID,
    IS_OPTIONAL
  ),
  (req, res, next) => processValidationErrors(req, res, next)
];

/**
 * Validation middleware for fetching initiate inspection by goods inward detail ID endpoint
 * @type {Array<import('express').RequestHandler>} Array of express-validator middleware
 * @classification Confidential
 */
export const validateInitiateInspectionByIdFetch = [
  validateParamField(
    GOODS_INWARD_DETAIL_ID,
    VALIDATION_MESSAGES.GOODS_INWARD_DETAIL_ID.INVALID,
    IS_REQUIRED
  ),
  validateQueryField(
    'part_quantity_type',
    'part_quantity_type must be either "unit" or "batch"',
    IS_REQUIRED
  )
    .isIn(['unit', 'batch'])
    .withMessage('part_quantity_type must be either "unit" or "batch"'),
  (req, res, next) => processValidationErrors(req, res, next)
];