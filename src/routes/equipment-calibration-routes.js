/**
 * File Name: equipment-calibration-routes.js
 * Description: Routes for Equipment Calibration module
 * Author: Esakkiraja
 * Created Date: 2025-11-17
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import equipmentCalibrationController from '../controllers/equipment-calibration-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import equipmentCalibrationConstants from '../constants/equipment-calibration-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateEquipmentCalibrationList } from '../validators/equipment-calibration-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    EQUIPMENT_CALIBRATION: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_EQUIPMENT_CALIBRATION_LIST },
  ACTION: {
    AUDIT: { QUALITY_CONTROL_EQUIPMENT_CALIBRATION_LIST }
  },
  MODULE_NAME
} = equipmentCalibrationConstants;

const {
  ACTIVITY_SLUG: { LIST },
  MENU_SLUG: { INCOMING_INSPECTION }
} = menuSlugConstants;

/**
 * API: Fetch All Equipment Calibrations
 * URL: /api/v1/quality-control/equipment-calibration/all
 * Method: GET
 * Query: status (optional), equipment_item_id (optional), equipment_calibration_id (optional)
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(INCOMING_INSPECTION, LIST),
  auditMiddleware(GET_EQUIPMENT_CALIBRATION_LIST, QUALITY_CONTROL_EQUIPMENT_CALIBRATION_LIST, MODULE_NAME, LIST),
  commonValidator.validateHeaders,
  validateEquipmentCalibrationList,
  connectDbMiddleware,
  equipmentCalibrationController.getEquipmentCalibrationList
);

export default router;

