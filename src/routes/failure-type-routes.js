/**
 * File Name: failure-type-routes.js
 * Description: Routes for Failure Type module
 * Author: Esakkiraja
 * Created Date: 2025-11-18
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import failureTypeController from '../controllers/failure-type-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import failureTypeConstants from '../constants/failure-type-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateFailureTypeList } from '../validators/failure-type-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    FAILURE_TYPE: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_FAILURE_TYPE_LIST },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_FAILURE_TYPE_LIST }
  },
  MODULE_NAME
} = failureTypeConstants;

const {
  ACTIVITY_SLUG: { LIST },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Fetch All Failure Types
 * URL: /api/v1/quality-control/failure-type/all
 * Method: GET
 * Query: status (optional)
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(INCOMING_INSPECTION, LIST),
  auditMiddleware(
    GET_FAILURE_TYPE_LIST,
    QUALITY_CONTROL_FAILURE_TYPE_LIST,
    MODULE_NAME,
    LIST
  ),
  commonValidator.validateHeaders,
  validateFailureTypeList,
  connectDbMiddleware,
  failureTypeController.getFailureTypeList
);

export default router;
