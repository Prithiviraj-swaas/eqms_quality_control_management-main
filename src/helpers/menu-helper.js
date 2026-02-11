/**
 * File Name: menu-helper.js
 *Classification : Confidential
 **/
import permissionsService from '../utils/permissions-utils.js';
import permissionsServiceConstants from '../constants/permissions-service-constants.js';
import logger from '../loggers/common-loggers.js';
const {
  WARNING_MESSAGES: { PERMISSIONS_NOT_LOADED }
} = permissionsServiceConstants;

class PermissionsManager {
  constructor() {
    this.permissions = null;
    this.isLoading = false;
    this.loadPromise = null;
  }

  /**
   * Function Name: loadPermissions
   * Params: payload, correlationId
   * Description: Load permissions from the API and cache them. This should be called
   *              during application initialization or first access.
   * Author: Aravind Sekar
   * Created Date: 19-07-2025
   */
  async loadPermissions(payload, correlationId) {
    // If already loaded, return cached permissions
    if (this.permissions) {
      return this.permissions;
    }

    // If currently loading, wait for the existing load to complete
    if (this.isLoading && this.loadPromise) {
      return await this.loadPromise;
    }

    // Start loading
    this.isLoading = true;
    this.loadPromise = await this._fetchPermissions(payload, correlationId);

    try {
      this.permissions = await this.loadPromise;
      this.isLoading = false;
      return this.permissions;
    } catch (error) {
      this.isLoading = false;
      this.loadPromise = null;
      throw error;
    }
  }

  /**
   * Function Name: getPermissions
   * Params: payload, correlationId (optional, used if not loaded)
   * Description: Get permissions synchronously. If not loaded, will load them first.
   *              For use when you need synchronous access after initialization.
   * Author: Aravind Sekar
   * Created Date: 19-07-2025
   */
  getPermissions(payload, correlationId) {
    if (!this.permissions) {
      logger.verbose(PERMISSIONS_NOT_LOADED);
    }
    return this.permissions;
  }

  /**
   * Function Name: refreshPermissions
   * Params: payload, correlationId
   * Description: Force refresh permissions from the API
   * Author: Aravind Sekar
   * Created Date: 19-07-2025
   */
  async refreshPermissions(payload, correlationId) {
    this.permissions = null;
    this.isLoading = false;
    this.loadPromise = null;
    return await this.loadPermissions(payload, correlationId);
  }

  async _fetchPermissions(payload, correlationId) {
    try {
      return await permissionsService.fetchPermissions(payload, correlationId);
    } catch (error) {
      const err = error;
      throw err;
    }
  }
}

// Create singleton instance
const permissionsManager = new PermissionsManager();

/**
 * Function Name: loadPermissions
 * Params: payload, correlationId
 * Description: Load permissions asynchronously. This should be called during
 *              application initialization or middleware setup.
 * Author: Aravind Sekar
 * Created Date: 19-07-2025
 */
const loadPermissions = async (payload, correlationId) => {
  return await permissionsManager.loadPermissions(payload, correlationId);
};

export { loadPermissions };
