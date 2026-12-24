import defineApp from '../../helpers/define-app.js';
import actions from './actions/index.js';
import auth from './auth/index.js';
import { gateway, addAuthHeader } from './common/api.js';

export default defineApp({
  name: 'FileFerry',
  key: 'fileferry',
  iconUrl: '{BASE_URL}/apps/fileferry/assets/favicon.svg',
  authDocUrl: '{DOCS_URL}/apps/fileferry/connection',
  supportsConnections: true,
  baseUrl: 'https://fileferry.tinysmartapps.com',
  apiBaseUrl: gateway,
  primaryColor: '#0645E8',
  beforeRequest: [addAuthHeader],
  auth,
  actions,
});
