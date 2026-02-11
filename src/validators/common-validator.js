import { header } from 'express-validator';
import processValidationErrors from './validation-error-processor.js';
import commonConstants from '../constants/common-constants.js';
import numbers from '../constants/number-constants.js';
const { ZERO } = numbers;
const {
  CONDITIONS: { EMPTY_ARRAY_LENGTH },
  DATATYPES: { STRING },
  VALIDATION_FIELDS: { TENANT_KEY, ORGANIZATION_ID, ROLE_ID, RBAC_TOKEN },
  VALIDATION_MESSAGES
} = commonConstants;

export const isObjectEmpty = objectName => {
  /**
   * Function Name: isObjectEmpty
   * Params: objectName
   * Description: Checks if the object is empty
   * Author: Esakkiraja
   * Created: 24-06-2025
   */
  return Object.keys(objectName).length === EMPTY_ARRAY_LENGTH;
};

export const isStringEmpty = str => {
  /**
   * Function Name: isStringEmpty
   * Params: str
   * Description: Checks if the string is empty
   * Author: Esakkiraja
   * Created: 24-06-2025
   */
  return !str || typeof str !== STRING || str.trim().length === EMPTY_ARRAY_LENGTH;
};

export const isString = str => {
  /**
   * Function Name: isString
   * Params: str
   * Description: Checks if the string is valid
   * Author: Esakkiraja
   * Created: 24-06-2025
   */
  return typeof str === STRING;
};
export const generateErrorMessage =
  field =>
    (value, { req }) => {
      if (!value) return `${field} is required`;
      return `Invalid value for ${field}`;
    };

export const validateExtraInputFields = (allowedInputFields, inputData) => {
  const allowedFields = Object.values(allowedInputFields);
  const inputKeys = Object.keys(inputData);
  const extraParams = inputKeys.filter(key => !allowedFields.includes(key));

  if (extraParams.length > ZERO) {
    throw new Error(`Invalid parameters: ${extraParams.join(', ')}`);
  }
  // Check for duplicate parameters
  const duplicates = inputKeys.filter((key, index, array) => array.indexOf(key) !== index);
  if (duplicates.length > ZERO) {
    throw new Error(`Duplicate parameters: ${duplicates.join(', ')}`);
  }
  return true;
};

// Common header validation
export const validateHeaders = [
  header(TENANT_KEY).trim().isInt().withMessage(VALIDATION_MESSAGES.TENANT_KEY.INVALID),
  header(ORGANIZATION_ID).trim().isInt().withMessage(VALIDATION_MESSAGES.ORGANIZATION_ID.INVALID),
  header(ROLE_ID).trim().isInt().withMessage(VALIDATION_MESSAGES.ROLE_ID.INVALID),
  header(RBAC_TOKEN).notEmpty().withMessage(VALIDATION_MESSAGES.RBAC_TOKEN.EMPTY),
  (req, res, next) => processValidationErrors(req, res, next)
];

const commonValidator = {
  validateHeaders
};

export default commonValidator;
