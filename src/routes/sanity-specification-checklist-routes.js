/**
 * File Name: sanity-specification-checklist-routes.js
 * Description: Routes for Sanity Specification Checklist module
 * @author Dinesh
 * @created 11-11-2025
 * @classification Confidential
 */

import { Router } from 'express';
const router = Router();
import sanitySpecChecklistController from
  '../controllers/sanity-specification-checklist-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import sanitySpecChecklistConstants from '../constants/sanity-specification-checklist-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import {
  validateSanitySpecChecklistListFetch,
  validateSanitySpecChecklistByIdFetch,
  validateSanitySpecChecklistUpsert,
  validateSanitySpecChecklistGroupDropdownFetch,
  validateSanitySpecChecklistDelete
} from '../validators/sanity-specification-checklist-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

// Constants
const {
  QUALITY_CONTROL: {
    SANITY_SPEC_CHECKLIST: { ACTION }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: {
    GET_SANITY_SPEC_CHECKLIST_LIST,
    GET_SANITY_SPEC_CHECKLIST_BY_ID,
    UPSERT_SANITY_SPEC_CHECKLIST,
    GET_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
    DELETE_SANITY_SPEC_CHECKLIST
  },
  ACTION: {
    AUDIT: {
      SANITY_SPEC_CHECKLIST_LIST,
      SANITY_SPEC_CHECKLIST_BY_ID,
      SANITY_SPEC_CHECKLIST_UPSERT,
      SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
      SANITY_SPEC_CHECKLIST_DELETE
    }
  },
  MODULE_NAME
} = sanitySpecChecklistConstants;

const {
  MENU_SLUG: { SANITY_SPEC_CHECKLIST },
  ACTIVITY_SLUG: { LIST, VIEW, UPSERT, DELETE }
} = menuSlugConstants;

/**
 * API: Fetch Sanity Specification Checklist List
 * URL: /api/v1/vendor-purchase/sanity-specification-checklist/all
 * Method: GET
 * Query: purchase_order_id (optional, integer), status (optional, integer)
 */
router.get(
  ACTION.FETCH_ALL,
  authMiddleware(SANITY_SPEC_CHECKLIST, LIST),
  auditMiddleware(GET_SANITY_SPEC_CHECKLIST_LIST, SANITY_SPEC_CHECKLIST_LIST, MODULE_NAME, LIST),
  commonValidator.validateHeaders,
  validateSanitySpecChecklistListFetch,
  connectDbMiddleware,
  sanitySpecChecklistController.getSanitySpecChecklistList
);

/**
 * API: Fetch Sanity Specification Checklist by ID
 * URL: /api/v1/vendor-purchase/sanity-specification-checklist/:purchase_order_id
 * Method: GET
 *
 */
router.get(
  ACTION.FETCH_BY_ID,
  auditMiddleware(GET_SANITY_SPEC_CHECKLIST_BY_ID, SANITY_SPEC_CHECKLIST_BY_ID, MODULE_NAME, VIEW),
  authMiddleware(SANITY_SPEC_CHECKLIST, VIEW),
  commonValidator.validateHeaders,
  validateSanitySpecChecklistByIdFetch,
  connectDbMiddleware,
  sanitySpecChecklistController.getSanitySpecChecklistById
);

/**
 * API: Upsert Sanity Specification Checklist
 * URL: /api/v1/vendor-purchase/sanity-specification-checklist/
 * Method: POST
 * Description: Creates or updates sanity specification checklist with specifications
 */
router.post(
  ACTION.UPSERT,
  auditMiddleware(UPSERT_SANITY_SPEC_CHECKLIST, SANITY_SPEC_CHECKLIST_UPSERT, MODULE_NAME, UPSERT),
  authMiddleware(SANITY_SPEC_CHECKLIST, UPSERT),
  commonValidator.validateHeaders,
  validateSanitySpecChecklistUpsert,
  connectDbMiddleware,
  sanitySpecChecklistController.upsertSanitySpecChecklist
);

/**
 * API: Fetch Sanity Specification Checklist Groups Dropdown
 * URL: /api/v1/vendor-purchase/sanity-specification-checklist/groups/all
 * Method: GET
 * Query: status (optional, integer)
 */
router.get(
  ACTION.GROUP_DROPDOWN,
  auditMiddleware(
    GET_SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
    SANITY_SPEC_CHECKLIST_GROUP_DROPDOWN,
    MODULE_NAME,
    LIST
  ),
  authMiddleware(SANITY_SPEC_CHECKLIST, LIST),
  commonValidator.validateHeaders,
  validateSanitySpecChecklistGroupDropdownFetch,
  connectDbMiddleware,
  sanitySpecChecklistController.getSanitySpecChecklistGroupDropdown
);

/**
 * API: Delete Sanity Specification Checklist (soft delete)
 * URL: /api/v1/vendor-purchase/sanity-specification-checklist/:sanity_specification_checklist_id
 * Method: DELETE
 */
router.delete(
  ACTION.DELETE,
  auditMiddleware(DELETE_SANITY_SPEC_CHECKLIST, SANITY_SPEC_CHECKLIST_DELETE, MODULE_NAME, DELETE),
  authMiddleware(SANITY_SPEC_CHECKLIST, DELETE),
  commonValidator.validateHeaders,
  validateSanitySpecChecklistDelete,
  connectDbMiddleware,
  sanitySpecChecklistController.deleteSanitySpecChecklist
);

export default router;
