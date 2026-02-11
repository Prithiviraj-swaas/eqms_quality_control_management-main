/**
 * File Name: inspection-hardware-result-routes.js
 * Description: Routes for Test Procedure Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import inspectionHardwareResultController from '../controllers/inspection-hardware-result-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import inspectionHardwareResultConstants from '../constants/inspection-hardware-result-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateInspectionHardwareResultFetchById,
  validateInspectionHardwareResultUpsert
} from '../validators/inspection-hardware-result-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import multerConfig from '../config/multer-config.js';

// Constants
const {
  QUALITY_CONTROL: {
    INSPECTION_HARDWARE_RESULT: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: {
    GET_INSPECTION_HARDWARE_RESULT_BY_ID,
    UPSERT_INSPECTION_HARDWARE_RESULT
  },
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INSPECTION_HARDWARE_RESULT_VIEW,
      QUALITY_CONTROL_INSPECTION_HARDWARE_RESULT_UPSERT
    }
  },
  MODULE_NAME
} = inspectionHardwareResultConstants;

const {
  ACTIVITY_SLUG: { VIEW, UPSERT },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Fetch Inspection Hardware Result by ID
 * URL: /api/v1/quality-control/inspection-hardware-result/:inspection_hardware_result_id
 * Method: GET
 * Params: inspection_hardware_result_id
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(INCOMING_INSPECTION, VIEW),
  auditMiddleware(
    GET_INSPECTION_HARDWARE_RESULT_BY_ID,
    QUALITY_CONTROL_INSPECTION_HARDWARE_RESULT_VIEW,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateInspectionHardwareResultFetchById,
  connectDbMiddleware,
  inspectionHardwareResultController.getInspectionHardwareResultById
);

/**
 * API: Upsert Single Inspection Hardware Result
 * URL: /api/v1/quality-control/inspection-hardware-result
 * Method: POST
 * Content-Type: multipart/form-data
 * @description Creates or updates a single inspection hardware result with file uploads
 * @author Esakkiraja
 * @since 2025-11-14
 */
router.post(
  ACTION.UPSERT,
  multerConfig,
  authMiddleware(INCOMING_INSPECTION, UPSERT),
  auditMiddleware(
    UPSERT_INSPECTION_HARDWARE_RESULT,
    QUALITY_CONTROL_INSPECTION_HARDWARE_RESULT_UPSERT,
    MODULE_NAME,
    UPSERT
  ),
  commonValidator.validateHeaders,
  validateInspectionHardwareResultUpsert,
  connectDbMiddleware,
  inspectionHardwareResultController.upsertInspectionHardwareResult
);

export default router;
