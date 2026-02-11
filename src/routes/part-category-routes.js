/* Classification-level: Confidential */

import express from 'express';
const router = express.Router();
import partCategoryConstants from '../constants/part-category-constants.js';
import partCategoryController from '../controllers/part-category-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import connectDBMiddleware from '../middlewares/connect-db.js';
import apiPathConstants from '../constants/api-path-constants.js';
import { validateFetchPartCategoryList } from '../validators/part-category-validator.js';

/**
 * @confidential
 * Classification : Confidential
 * @author Aruna Swaminathan
 * @created 20-11-2025
 **/

const {
  QUALITY_CONTROL: {
    PART_CATEGORY: { ACTION }
  }
} = apiPathConstants;

const {
  ACTION: {
    AUDIT: { VENDOR_PART_CATEGORY_LIST }
  },
  CONTROLLER_NAMES: {
    GET_PART_CATEGORY_LIST
  },
  MODULE_NAME
} = partCategoryConstants;

/**
 * @description METHOD: GET
 * @description URL : /api/v1/quality-control/part-category?purchase_order_id=1
 * @description API : To fetch distinct part categories for a given purchase order
 * @author Aruna Swaminathan
 * @created 20-11-2025
 */
router.get(
  ACTION.FETCH_LIST,
  validateFetchPartCategoryList,
  auditMiddleware(
    GET_PART_CATEGORY_LIST,
    VENDOR_PART_CATEGORY_LIST,
    MODULE_NAME
  ),
  authMiddleware(),
  connectDBMiddleware,
  partCategoryController.fetchPartCategoryList
);

export default router;

