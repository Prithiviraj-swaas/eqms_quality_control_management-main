/**
 * File Name: inspection-specification-routes.js
 * Description: Routes for Inspection Specification module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import { Router } from 'express';
import inspectionSpecificationController from '../controllers/inspection-specification-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import inspectionSpecificationConstants from '../constants/inspection-specification-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateInspectionSpecificationByGoodsInwardDetailId } from '../validators/inspection-specification-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
const router = Router();
// Constants
const {
  QUALITY_CONTROL: {
    INSPECTION_SPECIFICATION: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_INSPECTION_SPECIFICATION_VIEW }
  },
  MODULE_NAME
} = inspectionSpecificationConstants;

const {
  ACTIVITY_SLUG: { VIEW },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Get Inspection Specification by Goods Inward Detail ID
 * URL: /api/v1/quality-control/inspection-specification/:goods_inward_detail_id
 * Method: GET
 * Params: goods_inward_detail_id
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(INCOMING_INSPECTION, VIEW),
  auditMiddleware(
    GET_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID,
    QUALITY_CONTROL_INSPECTION_SPECIFICATION_VIEW,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateInspectionSpecificationByGoodsInwardDetailId,
  connectDbMiddleware,
  inspectionSpecificationController.getInspectionSpecificationByGoodsInwardDetailId
);

export default router;
