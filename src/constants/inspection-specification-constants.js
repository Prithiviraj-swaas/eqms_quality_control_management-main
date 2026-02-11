/**
 * File Name: test-procedure-inspection-constants.js
 * Description: Constants for Test Procedure Inspection module
 * Author: Esakkiraja
 * Created Date: 2025-11-04
 * Classification: Confidential
 */

export default {
  MODULE_NAME: 'inspection-specification',
  ACTION: {
    AUDIT: {
      QUALITY_CONTROL_INSPECTION_SPECIFICATION_VIEW:
        'Quality Control Inspection Specification View'
    }
  },
  CONTROLLER_NAMES: {
    GET_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID:
      'getInspectionSpecificationByGoodsInwardDetailId'
  },
  SERVICE_NAMES: {
    FETCH_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID:
      'fetchInspectionSpecificationByGoodsInwardDetailId'
  },
  REPO_NAMES: {
    FIND_INSPECTION_SPECIFICATION_BY_GOODS_INWARD_DETAIL_ID:
      'findInspectionSpecificationByGoodsInwardDetailId',
    FIND_PART_LK_ID_BY_GOODS_INWARD_DETAIL_ID:
      'findPartLkIdByGoodsInwardDetailId',
    FIND_OR_CREATE_INSPECTION_SPECIFICATION_PART_DETAILS:
      'findOrCreateInspectionSpecificationPartDetails',
    FIND_PURCHASE_ORDER_PART_DETAIL_ID_BY_GOODS_INWARD_DETAIL_ID:
      'findPurchaseOrderPartDetailIdByGoodsInwardDetailId'
  },
  MODELS: {
    GOODS_INWARD_DETAIL_MODEL: 'eqms_goods_inward_detail',
    PURCHASE_ORDER_PART_DETAIL_MODEL: 'eqms_purchase_order_part_detail',
    HARDWARE_TEST_PROCEDURE_SPEC_MODEL: 'eqms_hardware_test_procedure_spec',
    SOFTWARE_TEST_PROCEDURE_SPEC_MODEL: 'eqms_software_test_procedure_spec',
    PART_LK_MODEL: 'eqms_part_lk'
  },
  VALIDATION_FIELDS: {
    GOODS_INWARD_DETAIL_ID: 'goods_inward_detail_id',
    TYPE: 'type',
    SPECIFICATION: 'specification'
  },
  VALIDATION_MESSAGES: {
    GOODS_INWARD_DETAIL_ID: {
      INVALID: 'goods_inward_detail_id_invalid',
      REQUIRED: 'goods_inward_detail_id_required'
    },
    TYPE: {
      INVALID: 'type_invalid',
      REQUIRED: 'type_required'
    },
    READING_MONITOR: {
      INVALID: 'reading_monitor_invalid',
      REQUIRED: 'reading_monitor_required'
    },
    CAUSE_STAGE: {
      INVALID: 'cause_stage_invalid',
      REQUIRED: 'cause_stage_required'
    },
    FAILURE_TYPE_ID: {
      INVALID: 'failure_type_id_invalid',
      REQUIRED: 'failure_type_id_required'
    },
    RESULT_ID: {
      INVALID: 'result_id_invalid',
      REQUIRED: 'result_id_required'
    },
    ACTUAL_OUTPUT: {
      INVALID: 'actual_output_invalid',
      REQUIRED: 'actual_output_required'
    }
  },
  TYPE_VALUES: {
    HARDWARE: 'hardware',
    SOFTWARE: 'software',
    BOTH: 'both'
  },
  ERROR_MESSAGES: {
    GOODS_INWARD_DETAIL_NOT_FOUND: 'Goods inward detail not found',
  }
};
