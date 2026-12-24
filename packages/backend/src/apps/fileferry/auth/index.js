import { getCredits } from '../common/api.js';

export default {
  fields: [
    {
      key: 'screenName',
      label: 'Connection name',
      type: 'string',
      required: true,
      description: 'A name to identify this FileFerry account in Automatisch.',
    },
    {
      key: 'uploadToken',
      label: 'Upload token',
      type: 'string',
      required: true,
      description:
        'In FileFerry, go to Settings → Upload token → Copy upload token.',
    },
  ],

  async verifyCredentials($) {
    await getCredits($);
    await $.auth.set({
      screenName: $.auth.data.screenName,
      uploadToken: $.auth.data.uploadToken.trim(),
    });
  },

  async isStillVerified($) {
    await getCredits($);
    return true;
  },
};
