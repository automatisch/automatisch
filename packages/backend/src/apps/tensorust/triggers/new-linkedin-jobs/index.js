import defineTrigger from '../../../../helpers/define-trigger.js';
import pushUnseen from '../../common/push-unseen.js';

export default defineTrigger({
  name: 'New public LinkedIn jobs',
  key: 'newLinkedinJobs',
  description: 'Triggers on newly observed jobs in a public search sample.',
  pollInterval: 15,
  arguments: [
    {
      label: 'Keywords',
      key: 'keywords',
      type: 'string',
      required: true,
      description: 'Tensorust receives these keywords on every poll.',
      variables: false,
    },
    {
      label: 'Location',
      key: 'location',
      type: 'string',
      required: true,
      description: 'Tensorust receives this location on every poll.',
      variables: false,
    },
  ],

  async run($) {
    const keywords = $.step.parameters.keywords.trim();
    const location = $.step.parameters.location.trim();
    if (
      !keywords ||
      !location ||
      keywords.length > 100 ||
      location.length > 100
    ) {
      throw new Error(
        'Enter keywords and a location, up to 100 characters each.'
      );
    }

    const { data } = await $.http.post(
      '/linkedin-jobs?channel=automatisch',
      { source: 'public', queries: [{ keywords, location }] },
      { timeout: 15000, maxRedirects: 0 }
    );
    const empty = keywords + ' · ' + location + ': no public results returned.';
    if (
      !Array.isArray(data.jobs) ||
      (!data.jobs.length && data.warnings?.some((message) => message !== empty))
    ) {
      throw new Error('Unable to read public LinkedIn listings.');
    }

    pushUnseen($, data.jobs, (job) => job.jobId);
  },
});
