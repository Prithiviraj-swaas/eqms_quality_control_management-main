import express from 'express';
const router = express.Router();
import endpoints from '../constants/api-path-constants.js';
import apiResponse from '../utils/api-response.js';
import commonConstants from '../constants/common-constants.js';
import sanitySpecChecklistRoutes from './sanity-specification-checklist-routes.js';
import goodsInwardRoutes from './goods-inward-routes.js';
import sanityCheckInspectionRoutes from './sanity-check-inspection-routes.js';
import nonConformanceDetailsRoutes from './non-conformance-details-routes.js';
import incomingInspectionRoutes from './incoming-inspection-routes.js';
import initiateInspectionRoutes from './initiate-inspection-routes.js';
import inspectionSpecificationRoutes from './inspection-specification-routes.js';
import inspectionHardwareResultRoutes from './inspection-hardware-result-routes.js';
import inspectionSoftwareResultRoutes from './inspection-software-result-routes.js';
import equipmentItemRoutes from './equipment-item-routes.js';
import equipmentCalibrationRoutes from './equipment-calibration-routes.js';
import failureTypeRoutes from './failure-type-routes.js';
import formTeamRoutes from './form-team-routes.js';
import partCategoryRoutes from './part-category-routes.js';
import workflowActionRoutes from './workflow-action-routes.js';
import recordGenerationRoutes from './record-generation-routes.js';

/**
 *Classification : Confidential
 **/

const {
  API_BASE_PATH,
  APPLICATION_BASE_PATH,
  QUALITY_CONTROL: {
    BASE_PATH: QUALITY_CONTROL_BASE_PATH,
    GOODS_INWARD,
    SANITY_CHECK_INSPECTION,
    NON_CONFORMANCE_DETAILS,
    SANITY_SPEC_CHECKLIST,
    INCOMING_INSPECTION,
    INITIATE_INSPECTION,
    INSPECTION_SPECIFICATION,
    INSPECTION_HARDWARE_RESULT,
    INSPECTION_SOFTWARE_RESULT,
    EQUIPMENT_ITEM,
    EQUIPMENT_CALIBRATION,
    FAILURE_TYPE,
    FORM_TEAM,
    PART_CATEGORY,
    WORKFLOW_ACTION,
    RECORD_GENERATION
  }
} = endpoints;

const {
  HTTP_STATUS: { OK },
  SUCCESS_MESSAGES: { PING_SERVER }
} = commonConstants;

// PING ROUTE
router.get(`${APPLICATION_BASE_PATH}`, async (req, res) => {
  const response = apiResponse.successResponse(OK, PING_SERVER);
  res.status(OK).send(response);
});
// PING ROUTE FOR api/v1/quality-control
router.get(`${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}`, async (req, res) => {
  const response = apiResponse.successResponse(OK, PING_SERVER);
  res.status(OK).send(response);
});

// Sanity Specification Checklist Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${SANITY_SPEC_CHECKLIST.BASE_PATH}`,
  sanitySpecChecklistRoutes
);

// Sanity Check Inspection Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${SANITY_CHECK_INSPECTION.BASE_PATH}`,
  sanityCheckInspectionRoutes
);
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${NON_CONFORMANCE_DETAILS.BASE_PATH}`,
  nonConformanceDetailsRoutes
);
// Goods Inward Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${GOODS_INWARD.BASE_PATH}`,
  goodsInwardRoutes
);

// Incoming Inspection Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${INCOMING_INSPECTION.BASE_PATH}`,
  incomingInspectionRoutes
);

// Initiate Inspection Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${INITIATE_INSPECTION.BASE_PATH}`,
  initiateInspectionRoutes
);

// Inspection Specification Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${INSPECTION_SPECIFICATION.BASE_PATH}`,
  inspectionSpecificationRoutes
);

// Inspection Hardware Result Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${INSPECTION_HARDWARE_RESULT.BASE_PATH}`,
  inspectionHardwareResultRoutes
);

// Inspection Software Result Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${INSPECTION_SOFTWARE_RESULT.BASE_PATH}`,
  inspectionSoftwareResultRoutes
);

// Equipment Item Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${EQUIPMENT_ITEM.BASE_PATH}`,
  equipmentItemRoutes
);

// Equipment Calibration Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${EQUIPMENT_CALIBRATION.BASE_PATH}`,
  equipmentCalibrationRoutes
);

// Failure Type Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${FAILURE_TYPE.BASE_PATH}`,
  failureTypeRoutes
);

router.use(`${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${FORM_TEAM.BASE_PATH}`, formTeamRoutes);

router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${PART_CATEGORY.BASE_PATH}`,
  partCategoryRoutes
);

router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${WORKFLOW_ACTION.BASE_PATH}`,
  workflowActionRoutes
);

// Record Generation Routes
router.use(
  `${API_BASE_PATH}${QUALITY_CONTROL_BASE_PATH}${RECORD_GENERATION.BASE_PATH}`,
  recordGenerationRoutes
);

export default router;
