import { validationResult } from 'express-validator';
import commonConstants from '../constants/common-constants.js';
import errorHelper from '../helpers/error-helpers.js';

const processValidationErrors = (req, res, next) => {
  /**
   * Function Name: processValidationErrors
   * Params: req, res, next
   * Description: This function processes the validation errors from express-validator.
   * Author: Esakkiraja
   * Created: 29-11-2024
   */
  try {
    const {
      HTTP_STATUS,
      ERROR_MESSAGES,
      MESSAGE_CONFIG: { SPACE_REGEX, SPACE_REPLACEMENT }
    } = commonConstants;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errObj = errors.array().reduce((acc, item) => {
        if (item?.msg) {
          acc.push({
            [item.path]: item.msg?.toLowerCase()?.replace(SPACE_REGEX, SPACE_REPLACEMENT)
          });
        }
        return acc;
      }, []);

      const validationError = errorHelper.setErrorObj(
        HTTP_STATUS.UNPROCESSABLE,
        ERROR_MESSAGES.UNPROCESSED_DATA,
        errObj
      );
      throw validationError;
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

export default processValidationErrors;

