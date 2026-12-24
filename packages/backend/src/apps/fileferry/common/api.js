export const gateway = 'https://gateway.ephemeral-files.appcache.net/v1/files';

export const fileApi =
  /^https:\/\/[a-z0-9-]+\.ephemeral-files\.appcache\.net\/v1\/files$/;

// Automatisch also exposes a generic API Request action for connected apps.
export function addAuthHeader($, config) {
  if (
    !fileApi.test(config.baseURL) ||
    !/^\/[a-z][a-z0-9/-]*$/i.test(config.url) ||
    config.headers.has('host')
  ) {
    throw new Error('Use a relative FileFerry endpoint such as /quota.');
  }
  config.maxRedirects = 0;
  if (config.baseURL === gateway) {
    const token = $.auth.data.uploadToken?.trim();
    if (!token || !/^[\w.-]+$/.test(token)) {
      throw new Error('Enter a valid FileFerry upload token.');
    }
    config.headers.set('X-Api-Key', token);
  }
  return config;
}

export async function request($, url, data, upload) {
  let response;
  try {
    response = await $.http.request({
      url,
      method: data ? 'post' : 'get',
      data,
      timeout: 120000,
      ...(upload && {
        baseURL: upload.base,
        headers: { 'X-Api-Key': upload.key },
      }),
    });
  } catch (error) {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      throw new Error('FileFerry denied access. Check your connection.');
    }
    if (status === 402) throw new Error('Insufficient FileFerry credits.');
    if (status === 429)
      throw new Error('FileFerry rate limit reached. Try again later.');
    throw new Error(
      'FileFerry request failed. Check your connection and input.'
    );
  }
  if (response.data?.success !== true) {
    throw new Error('FileFerry did not confirm the operation.');
  }
  return response.data;
}

export async function getCredits($) {
  const { remainingStorageByteDays, remainingBandwidthBytes } = await request(
    $,
    '/quota'
  );
  for (const balance of [remainingStorageByteDays, remainingBandwidthBytes]) {
    if (!Number.isSafeInteger(balance) || balance < 0) {
      throw new Error('Invalid FileFerry credit balance.');
    }
  }
  return { remainingStorageByteDays, remainingBandwidthBytes };
}
