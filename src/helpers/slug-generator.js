/**
 * Function Name: toSlug
 * Classification : Confidential
 * Description: Function to convert string to slug format
 * Author: Esakkiraja
 * Created Date: 14-08-2025
 */
const toSlug = name =>
  name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '');

export default toSlug;
