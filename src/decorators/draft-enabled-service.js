import draftManagementService from '../services/draft-management-service.js';
/**
 * @module decorators/draft-enabled-service
 * @description Service decorator that adds draft management capabilities to services
 */
/**
 * Function Name: withDraftManagement
 * Classification : Confidential
 * Params: ServiceClass
 * Description: Service decorator that adds draft management capabilities to a service
 * Author: Aravind Sekar
 * Created Date: 2025-10-08
 */
export const withDraftManagement = ServiceClass => {
  return class extends ServiceClass {
    constructor() {
      super();
      this.draftService = draftManagementService;
    }
    normalizePayload = payload => {
      // Normalize the payload to a consistent format
      return {
        tenantKey: payload?.tenantKey || payload?.tenant_key || payload?.eqms_tenant_key || null,
        organizationId:
          payload?.orgId || payload?.organizationId || payload?.fk_eqms_organization_id || null,
        userId: payload?.createdBy || payload?.userId || null,
        authorization: payload?.authorization,
        rbacToken: payload?.rbacToken,
        roleId: payload?.roleId
      };
    };
    /**
     * Function Name: getContextData
     * Params: payload, menuSlug
     * Description: Prepares context data for draft operations
     * Author: Aravind Sekar
     * Created Date: 2025-10-08
     */
    getContextData = (payload, menuSlug, contextType, contextInstanceId) => {
      const normalizedPayload = this.normalizePayload(payload);

      return {
        tenantKey: normalizedPayload.tenantKey,
        organizationId: normalizedPayload.organizationId,
        contextInstanceId: contextInstanceId || null,
        userId: normalizedPayload.userId,
        authorization: normalizedPayload.authorization,
        rbacToken: normalizedPayload.rbacToken,
        roleId: normalizedPayload.roleId,
        menuSlug,
        contextType
      };
    };

    /**
     * Function Name: checkDraftData
     * Params: payload, correlationId, db, menuSlug
     * Description: Checks for draft data existence
     * Author: Aravind Sekar
     * Created Date: 2025-10-08
     */
    checkDraftData = async (
      payload,
      correlationId,
      db,
      menuSlug,
      contextType,
      contextInstanceId
    ) => {
      try {
        const context = this.getContextData(payload, menuSlug, contextType, contextInstanceId);
        const draftData = await this.draftService.getDraftData(context, correlationId, db);
        return draftData;
      } catch (error) {
        const err = error;
        throw err;
      }
    };

    /**
     * Function Name: clearDraftData
     * Params: payload, correlationId, db, menuSlug
     * Description: Clears draft data after successful operation
     * Author: Aravind Sekar
     * Created Date: 2025-10-08
     */
    clearDraftData = async (
      payload,
      correlationId,
      db,
      menuSlug,
      contextType,
      contextInstanceId
    ) => {
      try {
        const context = this.getContextData(payload, menuSlug, contextType, contextInstanceId);
        await this.draftService.deleteDraftData(context, correlationId, db);
      } catch (error) {
        const err = error;
        throw err;
      }
    };
  };
};
