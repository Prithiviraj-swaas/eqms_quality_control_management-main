import numbers from '../constants/number-constants.js';
import dateTimeFormat from '../utils/date-time-format.js';

/**
 *Classification : Confidential
 **/

const { ZERO } = numbers;

class FormTeamRequestDTO {
  constructor(data = {}) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.teamId = data.team_id;
    this.purchaseOrderId = data.purchase_order_number_id;
    this.statusId = data.status_id;
    this.teamDetails = data.purchase_team_details;
    this.userId = data.user_id;
    this.authorization = data.authorization;
    this.rbacToken = data.rbac_token;
    this.roleId = data.role_id;
    this.status = data.status;
  }

  static fetchAllRequest(data) {
    const instanceObj = new FormTeamRequestDTO(data);
    return {
      tenantKey: +instanceObj.tenantKey,
      organizationId: +instanceObj.organizationId,
      status: instanceObj.status
    };
  }

  static fetchByIdRequest({ headers = {}, params = {}, userId }) {
    const instance = new FormTeamRequestDTO({
      ...headers,
      ...params,
      user_id: userId
    });

    return {
      tenantKey: Number(instance.tenantKey),
      organizationId: Number(instance.organizationId),
      purchaseOrderId: Number(instance.purchaseOrderId),
      userId: Number(instance.userId),
      authorization: instance.authorization,
      rbacToken: instance.rbacToken,
      roleId: instance.roleId
    };
  }

  static upsertRequest({ headers = {}, body = {}, userId }) {
    const instance = new FormTeamRequestDTO({
      ...headers,
      ...body,
      user_id: userId
    });

    const teamDetails = Array.isArray(instance.teamDetails)
      ? instance.teamDetails.map(detail => {
        // Validate part_category_id before conversion
        if (!detail.part_category_id || isNaN(Number(detail.part_category_id))) {
          throw new Error('Invalid part_category_id');
        }

        return {
          teamDetailId:
              detail.purchase_team_detail_id !== undefined &&
              detail.purchase_team_detail_id !== null
                ? Number(detail.purchase_team_detail_id)
                : null,
          partCategoryId: Number(detail.part_category_id),
          skillId: Number(detail.skill_id),
          employeeId: Number(detail.employee_id),
          responsibility: detail.responsibility,
          responsibilityDescription: detail.responsibility_description,
          status: detail.status ? Number(detail.status) : null
        };
      })
      : [];

    return {
      tenantKey: Number(instance.tenantKey),
      organizationId: Number(instance.organizationId),
      purchaseOrderId: Number(instance.purchaseOrderId),
      statusId: Number(instance.statusId),
      teamDetails,
      userId: Number(instance.userId),
      date: new Date()
    };
  }
}

class FormTeamDeleteRequestDTO {
  constructor(data = {}) {
    this.tenantKey = data.tenant_key;
    this.organizationId = data.org_id;
    this.teamId = data.team_id;
    this.userId = data.user_id;
  }

  static getDeleteFormTeamRequestDTO(data = {}) {
    const instanceObj = new FormTeamDeleteRequestDTO(data);
    return {
      tenantKey: +instanceObj.tenantKey,
      organizationId: +instanceObj.organizationId,
      teamId: +instanceObj.teamId,
      userId: instanceObj.userId,
      date: new Date()
    };
  }
}

class FormTeamResponseDTO {
  static formatDate(dateValue) {
    if (!dateValue) return null;
    return dateTimeFormat.dateTimeFormatter(
      dateValue instanceof Date ? dateValue.toISOString() : dateValue
    );
  }

  static getListResponse(records = []) {
    if (!Array.isArray(records) || records.length === ZERO) return [];

    return records.map(record => ({
      team_id: record.id,
      status_id: record.fk_eqms_status_lk_id,
      status_name: record.eqms_status_lk?.status_name ?? null,
      status_slug: record.eqms_status_lk?.slug ?? null,
      // Added purchase_order_id to support direct reference to the purchase order without additional queries
      purchase_order_id: record.fk_eqms_purchase_order_id ?? null,
      purchase_order_no: record.eqms_purchase_order?.po_number ?? null,
      purchase_order_date: record.eqms_purchase_order?.po_date ?? null
    }));
  }

  static getDetailResponse(record) {
    if (!record) return [];

    const purchaseTeamDetails = Array.isArray(record.eqms_purchase_team_details)
      ? record.eqms_purchase_team_details.map(detail => {
        const partCategory = detail.eqms_part_category;
        const employee = detail.eqms_organization_employee;
        const skill = detail.eqms_hr_skill_master;
        const employeeFirstName = employee?.encrypted_employee_first_name ?? '';
        const employeeLastName = employee?.encrypted_employee_last_name ?? '';

        // fk_eqms_part_category_id should always exist (validated in repository)
        // Remove fallback chain to prevent masking data integrity issues
        return {
          purchase_team_detail_id: detail.id,
          part_category_id: detail.fk_eqms_part_category_id ?? null,
          purchase_part_category_name: partCategory?.part_category_name ?? null,
          skill_id: detail.fk_eqms_hr_skill_master_id,
          skill_name: skill?.skill_name ?? null,
          employee_id: detail.fk_eqms_organization_employee_id,
          employee_first_name: employeeFirstName,
          employee_last_name: employeeLastName,
          responsibility: detail.responsibility,
          responsibility_description: detail.responsibility_description,
          status: detail.fk_eqms_status_lk_id ?? null
        };
      })
      : [];

    return [
      {
        team_id: record.id,
        purchase_order_number_id: record.fk_eqms_purchase_order_id,
        purchase_order_date: record.eqms_purchase_order?.po_date ?? null,
        status_id: record.fk_eqms_status_lk_id,
        status_name: record.eqms_status_lk?.status_name ?? null,
        status_slug: record.eqms_status_lk?.slug ?? null,
        purchase_team_details: purchaseTeamDetails
      }
    ];
  }
}

export { FormTeamRequestDTO, FormTeamDeleteRequestDTO, FormTeamResponseDTO };