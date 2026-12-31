import verifyCredentials from './verify-credentials.js';
import isStillVerified from './is-still-verified.js';

export default {
  fields: [
    {
      key: 'apiKey',
      label: 'API Key',
      type: 'string',
      required: true,
      readOnly: false,
      value: null,
      placeholder: null,
      description:
        'Your Faraz SMS API key (sent in the Api-Key header). See https://docs.farazsms.com.',
      clickToCopy: false,
    },
    {
      key: 'lineNumber',
      label: 'Default Line Number',
      type: 'string',
      required: false,
      readOnly: false,
      value: null,
      placeholder: '+983000505',
      description:
        'Optional default sender line number (for example, +983000505).',
      clickToCopy: false,
    },
  ],

  verifyCredentials,
  isStillVerified,
};
