const verifyCredentials = async ($) => {
  if (!$.auth.data?.apiKey || !String($.auth.data.apiKey).trim()) {
    throw new Error('Faraz SMS API Key is required.');
  }

  const label = $.auth.data.lineNumber
    ? `Faraz SMS (${$.auth.data.lineNumber})`
    : 'Faraz SMS';

  await $.auth.set({
    screenName: label,
  });
};

export default verifyCredentials;
