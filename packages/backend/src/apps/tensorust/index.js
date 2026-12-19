import defineApp from '../../helpers/define-app.js';
import triggers from './triggers/index.js';

export default defineApp({
  name: 'Tensorust',
  key: 'tensorust',
  iconUrl: '{BASE_URL}/apps/tensorust/assets/favicon.svg',
  authDocUrl: '{DOCS_URL}/apps/tensorust/connection',
  supportsConnections: false,
  baseUrl: 'https://tools.tensorust.com',
  apiBaseUrl: 'https://tools.tensorust.com/api',
  primaryColor: '#115e59',
  triggers,
});
