import { body, param, check } from 'express-validator';
import commonConstants from '../constants/common-constants.js';

const {
  CONDITIONS: { EMPTY_ARRAY_LENGTH }
} = commonConstants;
const validateMessage = ({ key = '' }) => {
  return {
    EMPTY: {
      MESSAGE: `${key.toLocaleLowerCase().replace(/ /g, '_')}_required`,
      KEY: `${key.toUpperCase().replace(/ /g, '_')}_REQUIRED`
    },
    INVALID: {
      MESSAGE: `Invalid_${key.toLocaleLowerCase().replace(/ /g, '_')}`,
      KEY: `INVALID_${key.toUpperCase().replace(/ /g, '_')}`
    }
  };
};

export function bodyValidationRules(data = []) {

  return data.map(({ key, type }) => {
    const { EMPTY, INVALID } = validateMessage({ key });
    const reqBody = body(key);

    if (type === 'number') {
      reqBody.isInt({ gt: EMPTY_ARRAY_LENGTH }).withMessage(INVALID.MESSAGE);
    }

    if (type === 'string') {
      reqBody
        .trim()
        .custom(value => {
          if (!isNaN(value)) throw new Error(INVALID.MESSAGE);

          return true; // validation success
        })
        .withMessage(INVALID.MESSAGE);
    }
    return reqBody.notEmpty().withMessage(EMPTY.MESSAGE);
  });
}

export function paramValidationRules(data = []) {
  return data.map(({ key, type }) => {
    const { EMPTY, INVALID } = validateMessage({ key });
    const reqParam = param(key);

    if (type === 'number') {
      reqParam.isInt({ gt: EMPTY_ARRAY_LENGTH }).withMessage(INVALID.MESSAGE);
    }

    if (type === 'string') {
      reqParam
        .trim()
        .custom(value => {
          if (!isNaN(value)) throw new Error(INVALID.MESSAGE);

          return true; // validation success
        })
        .withMessage(INVALID.MESSAGE);
    }
    return reqParam.notEmpty().withMessage(EMPTY.MESSAGE);
  });
}
export function arrayValidationRules({ arrData = {}, subData = [] }) {
  const { INVALID } = validateMessage({ key: arrData.key });

  return check(arrData.key)
    .isArray()
    .custom(a => {
      if (!a.length) throw new Error(INVALID.MESSAGE);
      else return true;
    });
}