/**
 * File Name: equipment-item-routes.js
 * Description: Routes for Equipment Item module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import equipmentItemController from '../controllers/equipment-item-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import equipmentItemConstants from '../constants/equipment-item-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateEquipmentItemList } from '../validators/equipment-item-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    EQUIPMENT_ITEM: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_EQUIPMENT_ITEM_LIST },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_EQUIPMENT_ITEM_LIST }
  },
  MODULE_NAME
} = equipmentItemConstants;

const {
  ACTIVITY_SLUG: { LIST },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Fetch All Equipment Items
 * URL: /api/v1/quality-control/equipment-item/all
 * Method: GET
 * Query: status (optional), equipment_id (optional), equipment_item_id (optional)
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(INCOMING_INSPECTION, LIST),
  auditMiddleware(GET_EQUIPMENT_ITEM_LIST, QUALITY_CONTROL_EQUIPMENT_ITEM_LIST, MODULE_NAME, LIST),
  commonValidator.validateHeaders,
  validateEquipmentItemList,
  connectDbMiddleware,
  equipmentItemController.getEquipmentItemList
);

export default router;

