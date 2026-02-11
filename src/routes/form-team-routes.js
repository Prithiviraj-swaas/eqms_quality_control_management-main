/* Classification-level: Confidential */

import express from 'express';
const router = express.Router();
import formTeamConstants from '../constants/form-team-constants.js';
import formTeamController from '../controllers/form-team-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import connectDBMiddleware from '../middlewares/connect-db.js';
import apiPathConstants from '../constants/api-path-constants.js';
import {
  validateFetchAllFormTeam,
  validateFormTeamById,
  validateDeleteFormTeam,
  validateUpsertFormTeam
} from '../validators/form-team-validator.js';
import menuSlugConstants from '../constants/menu-slug-constants.js';

const {
  QUALITY_CONTROL: {
    FORM_TEAM: { ACTION }
  }
} = apiPathConstants;

const {
  ACTIONS: {
    AUDIT: { FETCH_ALL_FORM_TEAM, FETCH_FORM_TEAM_BY_ID, DELETE_FORM_TEAM, UPSERT_FORM_TEAM }
  },
  CONTROLLER_NAME: {
    FETCH_ALL_FORM_TEAM_CONTROLLER,
    FETCH_FORM_TEAM_BY_ID_CONTROLLER,
    DELETE_FORM_TEAM_CONTROLLER,
    UPSERT_FORM_TEAM_CONTROLLER
  },
  MODULE_NAME,
  SUB_MODULE_PROCESS: {
    FORM_TEAM: { FETCH, DELETE: DELETE_PROCESS, UPSERT: UPSERT_PROCESS }
  }
} = formTeamConstants;

const {
  MENU_SLUG: { FORM_TEAM },
  ACTIVITY_SLUG
} = menuSlugConstants;

/**
 * METHOD: GET
 * URL : /api/v1/quality-control/form-team/all?status=1
 * API : To fetch all form team records with optional status filter
 */
router.get(
  ACTION.FETCH_ALL_FORM_TEAM,
  validateFetchAllFormTeam,
  auditMiddleware(
    FETCH_ALL_FORM_TEAM_CONTROLLER,
    FETCH_ALL_FORM_TEAM,
    MODULE_NAME,
    FETCH
  ),
  authMiddleware(FORM_TEAM, ACTIVITY_SLUG.LIST),
  connectDBMiddleware,
  formTeamController.fetchAllFormTeams
);

/**
 * METHOD: GET
 * URL : /api/v1/quality-control/form-team/:team_id
 * API : To fetch a single form team record by ID
 */
router.get(
  ACTION.FETCH_FORM_TEAM_BY_ID,
  validateFormTeamById,
  auditMiddleware(
    FETCH_FORM_TEAM_BY_ID_CONTROLLER,
    FETCH_FORM_TEAM_BY_ID,
    MODULE_NAME,
    FETCH
  ),
  authMiddleware(FORM_TEAM, ACTIVITY_SLUG.VIEW),
  connectDBMiddleware,
  formTeamController.fetchFormTeamById
);

/**
 * METHOD: DELETE
 * URL : /api/v1/quality-control/form-team/:team_id
 * API : To delete a form team record by ID (soft delete - updates status to inactive)
 */
router.delete(
  ACTION.DELETE_FORM_TEAM,
  validateDeleteFormTeam,
  auditMiddleware(
    DELETE_FORM_TEAM_CONTROLLER,
    DELETE_FORM_TEAM,
    MODULE_NAME,
    DELETE_PROCESS
  ),
  authMiddleware(FORM_TEAM, ACTIVITY_SLUG.DELETE),
  connectDBMiddleware,
  formTeamController.deleteFormTeam
);

/**
 * METHOD: POST
 * URL : /api/v1/quality-control/form-team
 * API : To upsert a form team record (create or update)
 */
router.post(
  ACTION.UPSERT_FORM_TEAM,
  validateUpsertFormTeam,
  auditMiddleware(
    UPSERT_FORM_TEAM_CONTROLLER,
    UPSERT_FORM_TEAM,
    MODULE_NAME,
    UPSERT_PROCESS
  ),
  authMiddleware(FORM_TEAM, ACTIVITY_SLUG.UPSERT),
  connectDBMiddleware,
  formTeamController.upsertFormTeam
);

export default router;

