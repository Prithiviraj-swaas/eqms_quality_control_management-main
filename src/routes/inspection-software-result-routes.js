/**
 * File Name: inspection-software-result-routes.js
 * Description: Routes for Inspection Software Result module
 * Author: Esakkiraja
 * Created Date: 2025-11-14
 * @classification Confidential
 */

import { Router } from 'express';
const router = Router();
import inspectionSoftwareResultController from '../controllers/inspection-software-result-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import inspectionSoftwareResultConstants from '../constants/inspection-software-result-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateInspectionSoftwareResultUpsert,
  validateInspectionSoftwareResultById
} from '../validators/inspection-software-result-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import multerConfig from '../config/multer-config.js';

// Constants
const {
  QUALITY_CONTROL: {
    INSPECTION_SOFTWARE_RESULT: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: {
    UPSERT_INSPECTION_SOFTWARE_RESULT,
    GET_INSPECTION_SOFTWARE_RESULT_BY_ID
  },
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INSPECTION_SOFTWARE_RESULT_UPSERT,
      QUALITY_CONTROL_INSPECTION_SOFTWARE_RESULT_VIEW
    }
  },
  MODULE_NAME
} = inspectionSoftwareResultConstants;

const {
  ACTIVITY_SLUG: { UPSERT, VIEW },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Upsert Inspection Software Result
 * URL: /api/v1/quality-control/inspection-software-result
 * Method: POST
 * Content-Type: multipart/form-data
 * @description Creates or updates a inspection software result with file uploads
 * @author Esakkiraja
 * @since 2025-11-14
 */
router.post(
  ACTION.UPSERT,
  multerConfig,
  authMiddleware(INCOMING_INSPECTION, UPSERT),
  auditMiddleware(
    UPSERT_INSPECTION_SOFTWARE_RESULT,
    QUALITY_CONTROL_INSPECTION_SOFTWARE_RESULT_UPSERT,
    MODULE_NAME,
    UPSERT
  ),
  commonValidator.validateHeaders,
  validateInspectionSoftwareResultUpsert,
  connectDbMiddleware,
  inspectionSoftwareResultController.upsertInspectionSoftwareResult
);

/**
 * API: Fetch Inspection Software Result by ID
 * URL: /api/v1/quality-control/inspection-software-result/:inspectionSoftwareResultId
 * Method: GET
 * Content-Type: application/json
 * @description Fetches a inspection software result by ID
 * @author Esakkiraja
 * @since 2025-11-14
 */

router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(INCOMING_INSPECTION, VIEW),
  auditMiddleware(
    GET_INSPECTION_SOFTWARE_RESULT_BY_ID,
    QUALITY_CONTROL_INSPECTION_SOFTWARE_RESULT_VIEW,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateInspectionSoftwareResultById,
  connectDbMiddleware,
  inspectionSoftwareResultController.getInspectionSoftwareResultById
);
export default router;
