/**
 * File Name: record-generation-validator.js
 * Description: Validators for Record Generation module API endpoints
 * Classification: Confidential
 */

import { query } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import recordGenerationConstants from '../constants/record-generation-constants.js';
import { safeParseJSON } from '../utils/parsing-utils.js';
import numbers from '../constants/number-constants.js';

const { ZERO, TEN } = numbers;
const {
  VALIDATION_MESSAGES: { INCOMING_INSPECTION_RESULTS_ID, DATA_QUERY_PARAMETER }
} = recordGenerationConstants;

/**
 * Validates the parsed data object contains valid incoming_inspection_results_id
 * @param {Object} parsedData - Parsed JSON object
 * @throws {Error} If incoming_inspection_results_id is invalid
 */
const validateIncomingInspectionResultsId = parsedData => {
  if (
    parsedData.incoming_inspection_results_id === undefined ||
    parsedData.incoming_inspection_results_id === null
  ) {
    throw new Error(INCOMING_INSPECTION_RESULTS_ID.REQUIRED);
  }

  const incomingInspectionResultsId = parseInt(parsedData.incoming_inspection_results_id, TEN);
  if (isNaN(incomingInspectionResultsId) || incomingInspectionResultsId <= ZERO) {
    throw new Error(INCOMING_INSPECTION_RESULTS_ID.INVALID);
  }
};

/**
 * Parses and validates the data query parameter
 * @param {string} value - JSON string from query parameter
 * @returns {Object} Parsed data object
 * @throws {Error} If parsing or validation fails
 */
const parseAndValidateData = value => {
  if (!value || typeof value !== 'string') {
    throw new Error(DATA_QUERY_PARAMETER.INVALID_FORMAT);
  }

  const parsedData = safeParseJSON(value, null);

  if (!parsedData || typeof parsedData !== 'object' || Array.isArray(parsedData)) {
    throw new Error(DATA_QUERY_PARAMETER.INVALID_JSON);
  }

  validateIncomingInspectionResultsId(parsedData);
  return parsedData;
};

/**
 * Validator for incoming inspection record generation API
 * Validates incoming_inspection_results_id from data query parameter (JSON string)
 */
export const validateGenerateRecord = [
  query('data')
    .notEmpty()
    .withMessage(DATA_QUERY_PARAMETER.REQUIRED)
    .custom(value => {
      parseAndValidateData(value);
      return true;
    }),
  (req, res, next) => processValidationErrors(req, res, next)
];
