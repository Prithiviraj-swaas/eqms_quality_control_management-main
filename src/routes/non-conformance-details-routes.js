/**
 * File Name: non-conformance-details-routes.js
 * Description: Routes for Non-Conformance Details module
 * Author: Venkata Surya
 * Created Date: 2025-11-12
 * Classification: Confidential
 */

import { Router } from 'express';
const router = Router();
import nonConformanceDetailsController from '../controllers/non-conformance-details-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import nonConformanceDetailsConstants from '../constants/non-conformance-details-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateNonConformanceDetailsList,
  validateNonConformanceDetailsByIdFetch,
  validateNonConformanceDetailsUpsert
} from '../validators/non-conformance-details-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';
import multerConfig from '../config/multer-config.js';

// Constants
const {
  QUALITY_CONTROL: {
    NON_CONFORMANCE_DETAILS: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: {
    GET_NON_CONFORMANCE_DETAILS_LIST,
    GET_NON_CONFORMANCE_DETAILS_BY_ID,
    UPSERT_NON_CONFORMANCE_DETAILS
  },
  ACTION: {
    AUDIT: {
      VENDOR_NON_CONFORMANCE_DETAILS_LIST,
      VENDOR_NON_CONFORMANCE_DETAILS_BY_ID,
      VENDOR_NON_CONFORMANCE_DETAILS_UPSERT
    }
  },
  MODULE_NAME
} = nonConformanceDetailsConstants;

const {
  ACTIVITY_SLUG: { LIST, VIEW, UPSERT },
  MENU_SLUG:{NON_CONFORMANCE_DETAILS}
} = menuSlugConstants;

/**
 * API: Fetch All Non-Conformance Details Records
 * URL: /api/v1/quality-control/non-conformance-details/all
 * Method: GET
 * Query: status (optional)
 * @description Retrieves list of all non-conformance details with purchase and part information
 * @author Venkata Surya
 * @since 2025-11-12
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(NON_CONFORMANCE_DETAILS,LIST),
  auditMiddleware(
    GET_NON_CONFORMANCE_DETAILS_LIST,
    VENDOR_NON_CONFORMANCE_DETAILS_LIST,
    MODULE_NAME,
    LIST
  ),
  commonValidator.validateHeaders,
  validateNonConformanceDetailsList,
  connectDbMiddleware,
  nonConformanceDetailsController.getNonConformanceDetailsList
);

/**
 * API: Fetch Non-Conformance Details by Inspection Part Details ID
 * URL: /api/v1/quality-control/non-conformance-details/:inspection_part_details_id
 * Method: GET
 * Params: inspection_part_details_id
 * @description Retrieves detailed non-conformance information including action plans and files
 * @author Venkata Surya
 * @since 2025-11-12
 */
router.get(
  ACTION.FETCH_BY_ID,
  authMiddleware(NON_CONFORMANCE_DETAILS,VIEW),
  auditMiddleware(
    GET_NON_CONFORMANCE_DETAILS_BY_ID,
    VENDOR_NON_CONFORMANCE_DETAILS_BY_ID,
    MODULE_NAME,
    VIEW
  ),
  commonValidator.validateHeaders,
  validateNonConformanceDetailsByIdFetch,
  connectDbMiddleware,
  nonConformanceDetailsController.getNonConformanceDetailsById
);

/**
 * API: Upsert Non-Conformance Details
 * URL: /api/v1/quality-control/non-conformance-details
 * Method: POST
 * Content-Type: multipart/form-data
 * @description Creates or updates non-conformance details with action plans and file uploads
 * @author Venkata Surya
 * @since 2025-11-12
 */
router.post(
  ACTION.UPSERT,
  multerConfig,
  authMiddleware(NON_CONFORMANCE_DETAILS,UPSERT),
  auditMiddleware(
    UPSERT_NON_CONFORMANCE_DETAILS,
    VENDOR_NON_CONFORMANCE_DETAILS_UPSERT,
    MODULE_NAME,
    UPSERT
  ),
  commonValidator.validateHeaders,
  validateNonConformanceDetailsUpsert,
  connectDbMiddleware,
  nonConformanceDetailsController.upsertNonConformanceDetails
);

export default router;

