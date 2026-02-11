/**
 * File Name: record-generation-routes.js
 * Description: Routes for Record Generation module
 * Author: Auto-generated
 * Created Date: 2025-12-08
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import recordGenerationController from '../controllers/record-generation-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import recordGenerationConstants from '../constants/record-generation-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateGenerateRecord } from '../validators/record-generation-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    RECORD_GENERATION: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_INCOMING_INSPECTION_VARIABLES },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_RECORD_GENERATION_GENERATE }
  },
  MODULE_NAME
} = recordGenerationConstants;

const {
  ACTIVITY_SLUG: { VIEW },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Generate Record for Document
 * URL: /api/v1/quality-control/record-generation/
 * Method: GET
 * Body: { goods_inward_detail_id: number }
 * Description: Generates inspection record data formatted for document generation
 */
router.get(
  ACTION.INCOMING_INSPECTION,
  authMiddleware(INCOMING_INSPECTION, VIEW),
  auditMiddleware(
    GET_INCOMING_INSPECTION_VARIABLES,
    QUALITY_CONTROL_RECORD_GENERATION_GENERATE,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateGenerateRecord,
  connectDbMiddleware,
  recordGenerationController.getIncomingInspectionVariables
);

export default router;
