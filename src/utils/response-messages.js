export const Messages = {
  /**
   * Function Name: Messages
   * Param: {@param message:string}
   * Description: generate and return the response messages
   * Author: Rajakumaran velathisharma
   * Created: 27-11-2024
    * Classification: Confidential
   */
  fetched: ({ MODULE_NAME = '', message = '' }) => ({
    MESSAGE: `${MODULE_NAME}_${message}_fetch_success`
      .toLocaleLowerCase()
      .replace(/ /g, '_')
  }),
  inserted: ({ MODULE_NAME = '', message = '' }) => ({
    MESSAGE: `${MODULE_NAME}${message}insert_success`
      .toLocaleLowerCase()
      .replace(/ /g, '_')
  }),
  updated: ({ MODULE_NAME = '', message = '' }) => ({
    MESSAGE: `${MODULE_NAME}_${message}_update_success`
      .toLocaleLowerCase()
      .replace(/ /g, '_')
  }),
  deleted: ({ MODULE_NAME = '', message = '' }) => ({
    MESSAGE: `${MODULE_NAME}${message}delete_success`
      .toLocaleLowerCase()
      .replace(/ /g, '_')
  })
  // other messages...
};
export const errorMessages = {};
