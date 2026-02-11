/**
 * File Name: goods-inward-routes.js
 * Description: Routes for Goods Inward module
 * Author: Venkata Surya
 * Created Date: 2025-10-29
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import goodsInwardController from '../controllers/goods-inward-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import goodsInwardConstants from '../constants/goods-inward-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateGoodsInwardList,
  validateGoodsInwardByIdFetch,
  validateGoodsInwardUpsert,
  validateGoodsInwardDelete
} from '../validators/goods-inward-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    GOODS_INWARD: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { GET_GOODS_INWARD_LIST, GET_GOODS_INWARD_LIST_BY_ID, UPSERT_GOODS_INWARD },
  ACTION: {
    AUDIT: { VENDOR_GOODS_INWARD_LIST, VENDOR_GOODS_INWARD_LIST_BY_ID, VENDOR_GOODS_INWARD_UPSERT }
  },
  MODULE_NAME
} = goodsInwardConstants;

const {
  ACTIVITY_SLUG: { LIST, VIEW, UPSERT, DELETE },
  MENU_SLUG: { GOODS_INWARD }
} = menuSlugConstants;

/**
 * API: Fetch All Goods Inward Records
 * URL: /api/v1/vendor/goods-inward/all
 * Method: GET
 * Query: status (optional)
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(GOODS_INWARD, LIST),
  auditMiddleware(GET_GOODS_INWARD_LIST, VENDOR_GOODS_INWARD_LIST, MODULE_NAME, LIST),
  commonValidator.validateHeaders,
  validateGoodsInwardList,
  connectDbMiddleware,
  goodsInwardController.getGoodsInwardList
);

/**
 * API: Fetch Goods Inward by ID
 * URL: /api/v1/vendor/goods-inward/:goods_inward_id
 * Method: GET
 * Params: goods_inward_id
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(GOODS_INWARD, VIEW),
  auditMiddleware(GET_GOODS_INWARD_LIST_BY_ID, VENDOR_GOODS_INWARD_LIST_BY_ID, MODULE_NAME, VIEW),
  commonValidator.validateHeaders,
  validateGoodsInwardByIdFetch,
  connectDbMiddleware,
  goodsInwardController.getGoodsInwardListById
);

/**
 * API: Upsert Goods Inward
 * URL: /api/v1/vendor/goods-inward
 * Method: POST
 * Body: goods_inward_id (optional), vendor_id, purchase_order_number,
 *       received_date, status, goods_inward_details[]
 */
router.post(
  ACTION.UPSERT,
  authMiddleware(GOODS_INWARD, UPSERT),
  auditMiddleware(UPSERT_GOODS_INWARD, VENDOR_GOODS_INWARD_UPSERT, MODULE_NAME, UPSERT),
  commonValidator.validateHeaders,
  validateGoodsInwardUpsert,
  connectDbMiddleware,
  goodsInwardController.upsertGoodsInward
);

/**
 * API: Delete Goods Inward (soft delete)
 * URL: /api/v1/quality-control/goods-inward/:goods_inward_id
 * Method: DELETE
 * Params: goods_inward_id
 */
router.delete(
  ACTION.DELETE,
  authMiddleware(GOODS_INWARD, DELETE),
  auditMiddleware(
    goodsInwardConstants.CONTROLLER_NAMES.DELETE_GOODS_INWARD,
    goodsInwardConstants.ACTION.AUDIT.VENDOR_GOODS_INWARD_DELETE,
    MODULE_NAME,
    menuSlugConstants.ACTIVITY_SLUG.DELETE
  ),
  validateGoodsInwardDelete,
  commonValidator.validateHeaders,
  connectDbMiddleware,
  goodsInwardController.deleteGoodsInward
);

export default router;
