import defineApp from '../../helpers/define-app.js';
import addAuthHeader from './common/add-auth-header.js';
import auth from './auth/index.js';
import actions from './actions/index.js';

export default defineApp({
  name: 'Faraz SMS',
  key: 'farazsms',
  iconUrl: '{BASE_URL}/apps/farazsms/assets/favicon.svg',
  authDocUrl: '{DOCS_URL}/apps/farazsms/connection',
  supportsConnections: true,
  baseUrl: 'https://farazsms.com',
  apiBaseUrl: 'https://api.farazsms.com',
  primaryColor: '#1d4ed8',
  beforeRequest: [addAuthHeader],
  auth,
  actions,
});
