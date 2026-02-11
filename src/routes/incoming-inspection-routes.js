/**
 * File Name: incoming-inspection-routes.js
 * Description: Routes for Incoming Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import incomingInspectionController from '../controllers/incoming-inspection-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import incomingInspectionConstants from '../constants/incoming-inspection-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateIncomingInspectionByPurchaseOrderIdFetch } from '../validators/incoming-inspection-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    INCOMING_INSPECTION: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_INCOMING_INSPECTION_LIST, GET_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_INCOMING_INSPECTION_LIST, QUALITY_CONTROL_INCOMING_INSPECTION_VIEW }
  },
  MODULE_NAME
} = incomingInspectionConstants;

const {
  ACTIVITY_SLUG: { LIST, VIEW },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Fetch Incoming Inspection List
 * URL: /api/v1/quality-control/incoming-inspection/all
 * Method: GET
 * Query: status (optional)
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(INCOMING_INSPECTION, LIST),
  auditMiddleware(
    GET_INCOMING_INSPECTION_LIST,
    QUALITY_CONTROL_INCOMING_INSPECTION_LIST,
    MODULE_NAME,
    LIST
  ),
  commonValidator.validateHeaders,
  connectDbMiddleware,
  incomingInspectionController.getIncomingInspectionList
);

/**
 * API: Fetch Incoming Inspection by ID
 * URL: /api/v1/quality-control/incoming-inspection/:purchase_order_id
 * Method: GET
 * Params: purchase_order_id
 * Query: incoming_inspection_id (optional)
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(INCOMING_INSPECTION, VIEW),
  auditMiddleware(
    GET_INCOMING_INSPECTION_BY_PURCHASE_ORDER_ID,
    QUALITY_CONTROL_INCOMING_INSPECTION_VIEW,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateIncomingInspectionByPurchaseOrderIdFetch,
  connectDbMiddleware,
  incomingInspectionController.getIncomingInspectionByPurchaseOrderId
);

export default router;
