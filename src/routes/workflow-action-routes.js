import { Router } from 'express';
const router = Router();
import workflowActionController from '../controllers/workflow-action-controller.js';
import auditMiddleware from '../middlewares/audit-log-handler.js';
import endPoints from '../constants/api-path-constants.js';
import commonValidator from '../validators/common-validator.js';
import authMiddleware from '../middlewares/authentication-handler.js';
import workflowActionConstants from '../constants/workflow-action-constants.js';
import connectDbMiddleware from '../middlewares/connect-db.js';
import { validateWorkflowDocumentGeneration,
  validateWorkflowUpdateTransition } from '../validators/workflow-action-validator.js';

const {
  QUALITY_CONTROL : {
    WORKFLOW_ACTION: {
      ACTION: { CREATE_TRANSITION, UPDATE_TRANSITION, GENERATE_DOCUMENT_PATH }
    }
  }
} = endPoints;

const {
  CONTROLLER_NAMES: { CREATE_INSTANCE, UPDATE_TRANSITION_CONTROLLER, GENERATE_DOCUMENT },
  ACTION: {
    AUDIT: { ORG_CREATE_INSTANCE, ORG_UPDATE_TRANSITION, ORG_GENERATE_DOCUMENT }
  },
  MODULE_NAME,
  PROCESS: { CREATE }
} = workflowActionConstants;


// Add ABAC POST route
router.post(
  CREATE_TRANSITION,
  auditMiddleware(CREATE_INSTANCE, ORG_CREATE_INSTANCE, MODULE_NAME, CREATE),
  authMiddleware(),
  commonValidator.validateHeaders,
  connectDbMiddleware,
  workflowActionController.createInstance
);
//Update transition
router.put(
  UPDATE_TRANSITION,
  auditMiddleware(UPDATE_TRANSITION_CONTROLLER, ORG_UPDATE_TRANSITION, MODULE_NAME, CREATE),
  authMiddleware(),
  validateWorkflowUpdateTransition,
  connectDbMiddleware,
  workflowActionController.updateWorkflowStatus
);

//Generate document
router.post(
  GENERATE_DOCUMENT_PATH,
  auditMiddleware(GENERATE_DOCUMENT, ORG_GENERATE_DOCUMENT, MODULE_NAME, CREATE),
  authMiddleware(),
  commonValidator.validateHeaders,
  validateWorkflowDocumentGeneration,
  connectDbMiddleware,
  workflowActionController.generateDocument
);

export default router;
