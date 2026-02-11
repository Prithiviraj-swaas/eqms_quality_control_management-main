export const loggerMessages = {
  /**
   * Function Name: loggerMessages
   * Param: {@param sub_module:string, @param  process:string}
   * Description: generate and return the logger messages
   * Author: Rajakumaran velathisharma, Esakkiraja
   * Created: 27-11-2024
   * Updated: 24-12-2024
    * Classification: Confidential
   */
  INFO: {
    START: ({ module = '', process = '', type = '' }) =>
      `${type} : Start processing ${process} ${
        module.toLocaleLowerCase().replace('-', ' ')
      } request`,
    END: ({ module = '', process = '', type = '' }) =>
      `${type} : End processing ${process} ${module.toLocaleLowerCase().replace('-', ' ')} request`,
  },
};
