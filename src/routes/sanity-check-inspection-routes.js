/**
 * File Name: sanity-check-inspection-routes.js
 * Description: Routes for sanity check inspection endpoints
 * @author Aruna Swaminathan
 * @created 12-11-2025
 * @classification Confidential
 */

import { Router } from 'express';
const router = Router();
import sanityCheckInspectionController from '../controllers/sanity-check-inspection-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import sanityCheckInspectionConstants from '../constants/sanity-check-inspection-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateSanityCheckInspectionList,
  validateSanityCheckInspectionByIdFetch,
  validateSanityCheckInspectionUpsert,
  validateSanityCheckInspectionDelete
} from '../validators/sanity-check-inspection-validator.js';
import multerConfig from '../config/multer-config.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// constants
const {
  QUALITY_CONTROL: {
    SANITY_CHECK_INSPECTION: { ACTION }
  }
} = endPoints;

const {
  MENU_SLUG: { SANITY_CHECK_INSPECTION },
  ACTIVITY_SLUG: { VIEW, UPSERT, DELETE, LIST }
} = menuSlugConstants;

const {
  CONTROLLER_NAMES: {
    UPSERT_SANITY_CHECK_INSPECTION,
    GET_SANITY_CHECK_INSPECTION_BY_ID,
    GET_SANITY_CHECK_INSPECTION_LIST,
    DELETE_SANITY_CHECK_INSPECTION
  },
  ACTION: {
    AUDIT: {
      VENDOR_SANITY_CHECK_INSPECTION_UPSERT,
      VENDOR_SANITY_CHECK_INSPECTION_LIST,
      VENDOR_SANITY_CHECK_INSPECTION_LIST_BY_ID,
      VENDOR_SANITY_CHECK_INSPECTION_DELETE
    }
  },
  MODULE_NAME
} = sanityCheckInspectionConstants;

/**
 * API: Fetch All Sanity Check Inspections
 * URL: api/v1/quality-control/sanity-check-inspection/all
 * Method: GET
 * Query: status (optional, integer), purchase_order_id (optional, integer), part_detail_id (optional, integer), vendor_id (optional, integer)
 * Description: Retrieves list of sanity check inspections with optional filters
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(SANITY_CHECK_INSPECTION, LIST),
  auditMiddleware(
    GET_SANITY_CHECK_INSPECTION_LIST,
    VENDOR_SANITY_CHECK_INSPECTION_LIST,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateSanityCheckInspectionList,
  connectDbMiddleware,
  sanityCheckInspectionController.getSanityCheckInspectionList
);

/**
 * API: Fetch Sanity Check Inspection by ID
 * URL: api/v1/quality-control/sanity-check-inspection/
 * Method: GET
 * Query: sanity_check_inspection_id (optional, integer), purchase_order_id (optional, integer), part_detail_id (optional, integer)
 * Description: Retrieves detailed information about a specific sanity check inspection
 * including spec results and supporting files with DMS data
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(SANITY_CHECK_INSPECTION, VIEW),
  auditMiddleware(
    GET_SANITY_CHECK_INSPECTION_BY_ID,
    VENDOR_SANITY_CHECK_INSPECTION_LIST_BY_ID,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateSanityCheckInspectionByIdFetch,
  connectDbMiddleware,
  sanityCheckInspectionController.getSanityCheckInspectionById
);

/**
 * API: Upsert Sanity Check Inspection
 * URL: api/v1/quality-control/sanity-check-inspection/
 * Method: POST
 * Description: Creates or updates sanity check inspection with file upload support
 */
router.post(
  ACTION.UPSERT,
  multerConfig, // IMPORTANT: Add multer middleware FIRST for file uploads
  authMiddleware(SANITY_CHECK_INSPECTION, UPSERT),
  auditMiddleware(
    UPSERT_SANITY_CHECK_INSPECTION,
    VENDOR_SANITY_CHECK_INSPECTION_UPSERT,
    MODULE_NAME,
    UPSERT
  ),
  commonValidator.validateHeaders,
  validateSanityCheckInspectionUpsert,
  connectDbMiddleware,
  sanityCheckInspectionController.upsertSanityCheckInspection
);

/**
 * API: Delete Sanity Check Inspection
 * URL: api/v1/quality-control/sanity-check-inspection/:sanity_check_inspection_id
 * Method: DELETE
 * Params: sanity_check_inspection_id
 * Description: Soft deletes sanity check inspection (main table only) by setting status to INACTIVE
 */
router.delete(
  ACTION.DELETE,
  authMiddleware(SANITY_CHECK_INSPECTION, DELETE),
  auditMiddleware(
    DELETE_SANITY_CHECK_INSPECTION,
    VENDOR_SANITY_CHECK_INSPECTION_DELETE,
    MODULE_NAME,
    DELETE
  ),
  commonValidator.validateHeaders,
  validateSanityCheckInspectionDelete,
  connectDbMiddleware,
  sanityCheckInspectionController.deleteSanityCheckInspection
);

export default router;
