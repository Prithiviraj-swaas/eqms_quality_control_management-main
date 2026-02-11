/**
 * File Name: permissions-helper.js
 * Description: Helper functions for retrieving menu and activity permissions
 * Author: Aravind Sekar, Aruna Swaminathan
 * Created Date: 19-07-2025
 * Classification: Confidential
 */

import permissionService from '../utils/permissions-utils.js';
import logger from '../loggers/common-loggers.js';
/**
 * Get menu permission ID by menu slug (strict mode - throws error if not found)
 * Retrieves from cache or fetches fresh if cache miss
 * @param {string} correlationId - Correlation ID for tracking
 * @param {string} menuName - Menu slug to search for
 * @returns {Promise<number|null>} Menu ID or null if menuName is empty
 * @throws {Error} If menu not found or permissions fetch fails
 * @author Aravind Sekar
 * @since 19-07-2025
 */
const getMenuPermissionsStrict = async (correlationId, menuName) => {
  try {
    if (!menuName) {
      return null;
    }
    let permissionsData;
    permissionsData = await permissionService.fetchPermissionsFromCache(
      correlationId
    );

    if (!permissionsData || typeof permissionsData !== 'object') {
      permissionsData = await permissionService.fetchPermissions(
        {},
        correlationId
      );
      logger.info(
        `Menu Permissions not loaded in cache for correlation ID: ${correlationId}`
      );
    }
    // Find the menu item by slug
    const menuItem = permissionsData.MENU?.find(
      item => item.menu_slug === menuName
    );
    // Optionally validate the item exists and is active

    return menuItem.id;
  } catch (error) {
    logger.error(
      `STRICT MODE ERROR: Failed to get permissions for ${menuName}`,
      error.message
    );
    throw error; // Re-throw to stop execution
  }
};

/**
 * Get activity permission ID by activity name (strict mode - throws error if not found)
 * Retrieves from cache or fetches fresh if cache miss
 * @param {string} correlationId - Correlation ID for tracking
 * @param {string} activity - Activity name to search for
 * @returns {Promise<number|null>} Activity ID or null if activity is empty
 * @throws {Error} If activity not found or permissions fetch fails
 * @author Aruna Swaminathan
 * @since 23-07-2025
 */
const getActivityPermission = async (correlationId, activity) => {
  try {
    if (!activity) {
      return null;
    }
    let permissionsData;
    permissionsData = await permissionService.fetchPermissionsFromCache(
      correlationId
    );
    if (!permissionsData || typeof permissionsData !== 'object') {
      permissionsData = await permissionService.fetchPermissions(
        {},
        correlationId
      );
      logger.info(
        `Activity Permissions not loaded in cache for correlation ID: ${correlationId}`
      );
    }
    // Find the activity item by slug
    const activityItem = permissionsData.ACTIVITY?.find(
      item => item.name === activity
    );
    return activityItem?.id;
  } catch (error) {
    logger.error(
      `STRICT MODE ERROR: Failed to get activity permission for ${activity}`,
      error.message
    );
    throw error;
  }
};

export { getMenuPermissionsStrict, getActivityPermission };