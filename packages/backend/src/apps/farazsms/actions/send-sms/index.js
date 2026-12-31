import defineAction from '../../../../helpers/define-action.js';

export default defineAction({
  name: 'Send SMS',
  key: 'sendSms',
  description: 'Sends a text SMS to one or more recipients via Faraz SMS.',
  arguments: [
    {
      label: 'Line Number',
      key: 'lineNumber',
      type: 'string',
      required: false,
      description:
        'Sender line number (for example, +983000505). Falls back to the connection default.',
      variables: true,
    },
    {
      label: 'Recipients',
      key: 'recipients',
      type: 'string',
      required: true,
      description:
        'Comma-separated recipient mobile numbers (for example, +989121234567).',
      variables: true,
    },
    {
      label: 'Message',
      key: 'text',
      type: 'string',
      required: true,
      description: 'SMS message body.',
      variables: true,
    },
    {
      label: 'Number Format',
      key: 'numberFormat',
      type: 'dropdown',
      required: false,
      description: 'Digit format for message numbers.',
      variables: false,
      options: [
        { label: 'English', value: 'english' },
        { label: 'Persian', value: 'persian' },
      ],
    },
  ],

  async run($) {
    const lineNumber = (
      $.step.parameters.lineNumber ||
      $.auth.data.lineNumber ||
      ''
    ).trim();

    const recipients = String($.step.parameters.recipients || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      line_number: lineNumber,
      text: $.step.parameters.text,
      recipients,
      number_format: $.step.parameters.numberFormat || 'english',
    };

    const response = await $.http.post('/ws/v1/sms/simple', payload);

    $.setActionItem({ raw: response.data });
  },
});
