import defineTrigger from '../../../../helpers/define-trigger.js';
import pushUnseen from '../../common/push-unseen.js';

export default defineTrigger({
  name: 'New public Instagram posts',
  key: 'newInstagramPosts',
  description: 'Triggers on newly observed posts in a public profile sample.',
  pollInterval: 15,
  arguments: [
    {
      label: 'Public Instagram username',
      key: 'username',
      type: 'string',
      required: true,
      description: 'Tensorust receives this username on every poll.',
      variables: false,
    },
  ],

  async run($) {
    const username = $.step.parameters.username.trim().replace(/^@/, '');
    if (!/^(?!\.)(?!.*\.\.)[a-z0-9._]{1,30}(?<!\.)$/i.test(username)) {
      throw new Error('Enter a public Instagram username without a URL.');
    }

    const { data } = await $.http.post(
      '/instagram-posts?channel=automatisch',
      { targets: [username], premium: false },
      { timeout: 15000, maxRedirects: 0 }
    );
    const group = data.groups?.[0];
    if (group?.status === 'no_posts') return;
    if (group?.status !== 'ok' || !Array.isArray(group.posts)) {
      throw new Error('Unable to read public posts for this profile.');
    }

    pushUnseen($, group.posts, (post) => post.url);
  },
});
