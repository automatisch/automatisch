import defineAction from '../../../../helpers/define-action.js';
import shareFile from '../../common/share-file.js';

export default defineAction({
  name: 'Share file',
  key: 'shareFile',
  description: 'Uploads a file and returns an expiring download link.',
  arguments: [
    {
      label: 'File name',
      key: 'fileName',
      type: 'string',
      required: true,
      variables: true,
      description: 'Include the extension, for example sales-report.csv.',
    },
    {
      label: 'File content',
      key: 'content',
      type: 'string',
      required: true,
      variables: true,
      description:
        'Map text or Base64 data from a previous step. The maximum decoded file size is 25 MiB.',
    },
    {
      label: 'Content encoding',
      key: 'encoding',
      type: 'dropdown',
      required: true,
      value: 'text',
      options: [
        { label: 'Text (UTF-8)', value: 'text' },
        { label: 'Base64', value: 'base64' },
      ],
    },
    {
      label: 'Keep file for days',
      key: 'keepForDays',
      type: 'string',
      required: true,
      variables: true,
      value: '1',
      description: 'Enter a whole number from 1 to 365.',
    },
    {
      label: 'Download password',
      key: 'password',
      type: 'string',
      required: false,
      variables: true,
      description:
        'Optional. Use a unique file password. This value is stored in flow settings and run history.',
    },
    {
      label: 'Logo URL',
      key: 'logoUrl',
      type: 'string',
      required: false,
      variables: true,
      description: 'An HTTPS URL for the logo on the download page.',
    },
    {
      label: 'Direct download',
      key: 'directDownload',
      type: 'dropdown',
      required: true,
      value: 'false',
      options: [
        { label: 'No', value: 'false' },
        { label: 'Yes', value: 'true' },
      ],
    },
  ],
  async run($) {
    const raw = await shareFile($, $.step.parameters);
    $.setActionItem({ raw });
  },
});
