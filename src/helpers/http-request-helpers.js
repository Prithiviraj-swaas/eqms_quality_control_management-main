import axios from 'axios';
class HttpRequestHelpers {
  callHttpRequest = async options => {
    /**
     * Function Name: httpRequestHelpers
     * Params: options
     * Description: A helper function using Axios can handle both GET
                    and POST methods for making HTTP requests.
     * Author: Esakkiraja
     * Created: 27-09-2024
      * Classification: Confidential
     */
    return await axios
      .request(options)
      .then(response => {
        return response.data;
      })
      .catch(error => {
        throw error;
      });
  };

  createOptionObjects = async requestObject => {
    /**
     * Function Name: createOptionObjects
     * Params: requestObject
     * Description: This helper function creates options objects for GET/POST requests.
     * Author: Esakkiraja
     * Created: 27-09-2024
     * Updated By: Esakkiraja
     * Updated Date: 27-11-2024
      * Classification: Confidential
     */
    const { method, url, data, withCredentials, timeout } = requestObject;
    let { headers } = requestObject;
    let config = {
      method,
      url
    };

    if (data) {
      config = { ...config, data };
    }
    if (timeout) {
      config = { ...config, timeout };
    }

    // Prepare the cookies for forwarding
    if (withCredentials) {
      config = { ...config, withCredentials };
      headers = { ...headers };
    }

    config = { ...config, headers };
    return config;
  };
}

export default new HttpRequestHelpers();
