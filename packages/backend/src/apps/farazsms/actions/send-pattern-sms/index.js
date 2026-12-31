import defineAction from '../../../../helpers/define-action.js';

export default defineAction({
  name: 'Send Pattern SMS',
  key: 'sendPatternSms',
  description:
    'Sends a pre-approved OTP or transactional pattern SMS via Faraz SMS.',
  arguments: [
    {
      label: 'Pattern Code',
      key: 'code',
      type: 'string',
      required: true,
      description: 'Approved Faraz SMS pattern code.',
      variables: true,
    },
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
      label: 'Recipient',
      key: 'recipient',
      type: 'string',
      required: true,
      description: 'Recipient mobile number (for example, +989121234567).',
      variables: true,
    },
    {
      label: 'Attributes (JSON)',
      key: 'attributes',
      type: 'string',
      required: true,
      description:
        'JSON object of pattern variables (for example, {"code":"482910"}).',
      variables: true,
    },
  ],

  async run($) {
    const lineNumber = (
      $.step.parameters.lineNumber ||
      $.auth.data.lineNumber ||
      ''
    ).trim();

    const rawAttributes = $.step.parameters.attributes;
    const attributes =
      typeof rawAttributes === 'string'
        ? JSON.parse(rawAttributes)
        : rawAttributes || {};

    const payload = {
      code: String($.step.parameters.code).trim(),
      attributes,
      recipient: String($.step.parameters.recipient).trim(),
      line_number: lineNumber,
    };

    const response = await $.http.post('/ws/v1/sms/pattern', payload);

    $.setActionItem({ raw: response.data });
  },
});
