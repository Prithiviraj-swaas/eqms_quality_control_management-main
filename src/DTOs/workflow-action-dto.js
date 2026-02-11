export class WorkflowActionRequestDTO {
  /**
   * Function Name: constructor
   * Classification : Confidential
   * Description: Function to constructor
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  constructor(data) {
    this.role = Number(data.role);
    this.department = data?.department?.map(dept => Number(dept));
    this.authorization = data.authorization;
    this.roleId = +data.role_id;
    this.rbacToken = data.rbac_token;
    this.tenantKey = +data.tenant_key;
    this.orgId = +data.org_id;
    this.contextId = data.context_id;
    this.contextType = data.context_type;
    this.comment = data.comment;
    this.newStatusId = +data.new_status_id;
    this.reviewer = data.reviewer;
    this.userId = +data.user_id;
    this.menuId = +data.menu_id;
    this.projectInstanceId = +data.project_instance_id;
    this.versionType = data.version_type;
    this.verificationType = data.verification_type;
    this.waterMarkText = data.water_mark_text;
    this.taskId = data.task_id;
    this.uniqueId = data.unique_id;
  }
  static getCreateInstanceRequestDTO(data) {
    return new WorkflowActionRequestDTO(data);
  }
  static createWorkflowActionRequestDTO(data) {
    const request = new WorkflowActionRequestDTO(data);
    return {
      tenantKey: +request.tenantKey,
      orgId: +request.orgId,
      menuId: +request.menuId,
      contextId: +request.contextId,
      contextType: request.contextType,
      newStatusId: +request.newStatusId,
      comment: request.comment,
      reviewer: request.reviewer,
      userId: request.userId,
      authorization: request.authorization,
      rbacToken: request.rbacToken,
      roleId: request.roleId,
      date: request.date,
      taskId: Number(request.taskId) || null,
      uniqueId: Number(request.uniqueId) || null
    };
  }

  static getGenerateDocumentRequestDTO(data) {
    const request = new WorkflowActionRequestDTO(data);
    return {
      tenantKey: +request.tenantKey,
      orgId: +request.orgId,
      menuId: +request.menuId,
      contextId: request.contextId ? request.contextId.map(id => +id) : [],
      contextType: request.contextType,
      projectInstanceId: +request.projectInstanceId,
      versionType: request.versionType,
      verificationType: request.verificationType,
      waterMarkText: request.waterMarkText,
      authorization: request.authorization,
      rbacToken: request.rbacToken,
      roleId: request.roleId
    };
  }
}

export class WorkflowActionResponseDTO {
  /**
   * Function Name: constructor
   * Classification : Confidential
   * Description: Function to constructor
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  constructor(data) {
    this.objectId = data?.eqms_object?.ref_id || null;
    this.objectName = data?.eqms_object?.name || null;
    this.projectInstanceId =
      data?.eqms_object?.eqms_object_project_instance[0]?.fk_eqms_project_instance_id || null;
  }

  static workflowActionResponseDto(dataArray) {
    return dataArray.map(item => new WorkflowActionResponseDTO(item));
  }
}

export class ProjectTaskResponseDTO {
  /**
   * Function Name: constructor
   * Classification : Confidential
   * Description: Function to constructor
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  constructor(data) {
    this.id = data.id;
    this.tenantKey = data.eqms_tenant_key;
    this.orgId = data.fk_eqms_organization_id;
    this.projectInstanceHeaderId = data.fk_eqms_project_instance_header_id;
    this.taskName = data.task_name;
    this.taskStageOrder = data.task_stage_order;
    this.taskOrder = data.task_order;
    this.status = data.status;
    this.createdDate = data.created_date;
    this.createdBy = data.created_by;
    this.modifiedDate = data.modified_date;
    this.modifiedBy = data.modified_by;
    this.taskData = data.task_data;
    this.hasSubtask = data.has_subtask;
    this.workflowStatusRefId = data.fk_eqms_workflow_status_ref_id;
  }

  static fromArray(dataArray) {
    return dataArray.map(item => new ProjectTaskResponseDTO(item));
  }
}
export class MenuResponseDTO {
  /**
   * Function Name: constructor
   * Classification : Confidential
   * Description: Function to constructor
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  constructor(data) {
    this.id = data.id;
    this.menuId = data.fk_eqms_menu_lk_id;
    this.formId = data.fk_eqms_form_id;
  }
  static menuResponseDto(data) {
    const response = new MenuResponseDTO(data);
    return {
      id: +response.id,
      menuId: +response.menuId,
      formId: +response.formId
    };
  }
}
export class FormTemplateResponseDTO {
  /**
   * Function Name: constructor
   * Classification : Confidential
   * Description: Function to constructor
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  constructor(data) {
    this.id = data.id;
    this.documentTemplateId = +data.fk_eqms_document_template_id;
    this.formId = +data.fk_eqms_form_id;
    this.templateName = data?.eqms_document_template?.document_template_name;
    this.templateContextType =
      data?.eqms_document_template?.eqms_document_template_type_lk?.document_template_type;
  }
  static formTemplateResponseDto(data) {
    if (!data) {
      return [];
    }
    return data.map(item => {
      return new FormTemplateResponseDTO(item);
    });
  }
}
export class ProjectInstanceResponseDTO {
  /**
   * Function Name: constructor
   * Classification : Confidential
   * Description: Function to constructor
   * Created Date: 14-08-2025
   * Author: Esakkiraja
   */
  constructor(data) {
    this.projectInstanceId = data?.fk_eqms_project_instance_id;
  }
  static projectInstance(data) {
    const response = new ProjectInstanceResponseDTO(data[0]);
    return {
      projectInstanceId: +response.projectInstanceId
    };
  }
}

export class RoleResponseDTO {
  constructor(data) {
    this.role_id = data.ref_id;
    this.role_level = data.role_level;
    this.role_name = data.role_name;
    this.role_slug = data.slug;
    this.is_active = data.status;
  }
  static roleResponseDTOMapper(data) {
    const roles = Array.isArray(data) ? data : [data];
    return roles.map(item => {
      const roleResponse = new RoleResponseDTO(item);
      return {
        role_id: roleResponse.role_id,
        role_level: roleResponse.role_level,
        role_name: roleResponse.role_name,
        role_slug: roleResponse.role_slug,
        is_active: roleResponse.is_active
      };
    });
  }
}