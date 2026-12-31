const addAuthHeader = ($, requestConfig) => {
  if (requestConfig.headers && $.auth.data?.apiKey) {
    requestConfig.headers['Api-Key'] = $.auth.data.apiKey;
    requestConfig.headers['Content-Type'] = 'application/json';
    requestConfig.headers.Accept = 'application/json';
  }

  return requestConfig;
};

export default addAuthHeader;
