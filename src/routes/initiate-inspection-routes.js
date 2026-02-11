/**
 * File Name: initiate-inspection-routes.js
 * Description: Routes for Initiate Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-19
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import initiateInspectionController from '../controllers/initiate-inspection-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import initiateInspectionConstants from '../constants/initiate-inspection-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateUpsertInitiateInspection,
  validateInitiateInspectionByIdFetch
} from '../validators/initiate-inspection-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import uploadMultipleFiles from '../config/multer-config.js';

// Constants
const {
  QUALITY_CONTROL: {
    INITIATE_INSPECTION: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { UPSERT_INITIATE_INSPECTION, GET_INITIATE_INSPECTION_BY_ID },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_INITIATE_INSPECTION_UPSERT, QUALITY_CONTROL_INITIATE_INSPECTION_VIEW }
  },
  MODULE_NAME
} = initiateInspectionConstants;

const {
  ACTIVITY_SLUG: { UPSERT, VIEW },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Fetch Initiate Inspection by Goods Inward Detail ID
 * URL: /api/v1/quality-control/initiate-inspection/?goods_inward_detail_id=1&part_quantity_type=unit
 * Method: GET
 * Query Params: goods_inward_detail_id (required), part_quantity_type (required, must be 'unit' or 'batch')
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(INCOMING_INSPECTION, VIEW),
  auditMiddleware(
    GET_INITIATE_INSPECTION_BY_ID,
    QUALITY_CONTROL_INITIATE_INSPECTION_VIEW,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateInitiateInspectionByIdFetch,
  connectDbMiddleware,
  initiateInspectionController.getInitiateInspectionById
);

/**
 * API: Upsert Initiate Inspection
 * URL: /api/v1/quality-control/initiate-inspection/
 * Method: POST
 */
router.post(
  ACTION.UPSERT,
  authMiddleware(INCOMING_INSPECTION, UPSERT),
  auditMiddleware(
    UPSERT_INITIATE_INSPECTION,
    QUALITY_CONTROL_INITIATE_INSPECTION_UPSERT,
    MODULE_NAME,
    UPSERT
  ),
  commonValidator.validateHeaders,
  uploadMultipleFiles,
  validateUpsertInitiateInspection,
  connectDbMiddleware,
  initiateInspectionController.upsertInitiateInspection
);

export default router;
