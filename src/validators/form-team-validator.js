import { body, param, query } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import commonValidator from './common-validator.js';
import formTeamConstants from '../constants/form-team-constants.js';
import numbers from '../constants/number-constants.js';

/**
 *Classification : Confidential
 **/
const {
  VALIDATION_FIELDS: {
    TEAM_ID,
    STATUS,
    PURCHASE_ORDER_NUMBER_ID
  },
  VALIDATION_MESSAGES
} = formTeamConstants;

const { ZERO, ONE } = numbers;

const validateParamPurchaseOrderId = () => {
  return param(PURCHASE_ORDER_NUMBER_ID)
    .isInt({ gt: ZERO })
    .withMessage(VALIDATION_MESSAGES.PURCHASE_ORDER_NUMBER_ID.INVALID);
};

const validateDeleteParamTeamId = () => {
  return param(TEAM_ID)
    .isInt({ gt: ZERO })
    .withMessage(VALIDATION_MESSAGES.TEAM_ID.INVALID);
};

export const validateFetchAllFormTeam = [
  ...commonValidator.validateHeaders,
  query(STATUS)
    .optional()
    .isInt({ min: ZERO })
    .withMessage(VALIDATION_MESSAGES.STATUS.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

export const validateFormTeamById = [
  ...commonValidator.validateHeaders,
  validateParamPurchaseOrderId(),
  (req, res, next) => processValidationErrors(req, res, next)
];

export const validateDeleteFormTeam = [
  ...commonValidator.validateHeaders,
  validateDeleteParamTeamId(),
  (req, res, next) => {
    processValidationErrors(req, res, next);
  }
];

export const validateUpsertFormTeam = [
  ...commonValidator.validateHeaders,
  body(PURCHASE_ORDER_NUMBER_ID)
    .isInt({ gt: ZERO })
    .withMessage(VALIDATION_MESSAGES.PURCHASE_ORDER_NUMBER_ID.INVALID),
  (req, res, next) => processValidationErrors(req, res, next)
];

export default {
  validateFetchAllQuery: validateFetchAllFormTeam,
  validateFetchByIdParams: validateFormTeamById,
  validateUpsertBody: validateUpsertFormTeam,
  validateDeleteFormTeam
};

