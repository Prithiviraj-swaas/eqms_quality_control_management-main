/**
 * File Name: menu-slug-constants.js
 *Classification : Confidential
 **/
/**
 * File Name: menu-slug-constants.js
 * Description: Constants for menu slug mappings to resolve dynamic menu IDs
 * Author: Surya
 * Created Date: 25-10-2025
 */

const MENU_SLUG = {
  NON_CONFORMANCE_DETAILS: 'non_conformance_details',
  SANITY_SPEC_CHECKLIST: 'sanity_specification_checklist',
  GOODS_INWARD: 'goods_inward',
  FORM_TEAM: 'form_a_team',
  SANITY_CHECK_INSPECTION: 'sanity_check_inspection',
  INCOMING_INSPECTION: 'incoming_inspection'
};

const ACTIVITY_SLUG = {
  LIST: 'List',
  VIEW: 'View',
  INSERT: 'Insert',
  UPDATE: 'Update',
  DELETE: 'Delete',
  SUBMIT_FOR_REVIEW: 'Submit for Review',
  SEND_FOR_APPROVAL: 'Send For Approval',
  APPROVE: 'Approve',
  REJECT: 'Reject',
  UPSERT: 'Upsert'
};

const MENU_TYPES = {
  MENU: 'MENU',
  ACTIVITIES: 'ACTIVITIES'
};

const CONTEXT_TYPES = {
  GOODS_INWARD: 'goods_inward',
  NON_CONFORMANCE_DETAILS: 'non_conformance_details',
  SANITY_SPEC_CHECKLIST: 'sanity_specification_checklist',
  PURCHASE_ORDER: 'purchase_order',
  HARDWARE: 'hardware',
  SOFTWARE: 'software',
  INITIATE_INSPECTION: 'initiate_inspection',
  SANITY_CHECK_INSPECTION: 'sanity_check_inspection',
  INCOMING_INSPECTION: 'incoming_inspection',
  FORM_TEAM: 'form_a_team',
};

export default {
  ACTIVITY_SLUG,
  MENU_SLUG,
  MENU_TYPES,
  CONTEXT_TYPES
};
