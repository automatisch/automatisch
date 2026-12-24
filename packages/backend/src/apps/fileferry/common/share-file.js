import { createHash } from 'node:crypto';
import { request } from './api.js';

const maxBytes = 25 * 1024 * 1024;
const chunkSize = 4 * 1024 * 1024;

function decode(content, encoding) {
  if (typeof content !== 'string' || !content.length) {
    throw new Error('Provide non-empty file content.');
  }
  if (encoding === 'text') {
    if (Buffer.byteLength(content) > maxBytes)
      throw new Error('File exceeds 25 MiB.');
    return Buffer.from(content);
  }
  if (encoding !== 'base64') throw new Error('Select Text or Base64.');
  const value = content.replace(/\s/g, '');
  if (
    !value ||
    value.length % 4 === 1 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(value) ||
    (value.endsWith('=') && value.length % 4 !== 0)
  ) {
    throw new Error('Invalid Base64 file content.');
  }
  if (Buffer.byteLength(value, 'base64') > maxBytes)
    throw new Error('File exceeds 25 MiB.');
  return Buffer.from(value, 'base64');
}

function uploadTarget(ticket, token) {
  const {
    objectId,
    satelliteToken: key,
    satelliteUriToUploadParts: part,
  } = ticket;
  const allowed =
    /^https:\/\/[a-z0-9-]+\.ephemeral-files\.appcache\.net\/v1\/files\/part$/;
  if (
    typeof part !== 'string' ||
    !allowed.test(part) ||
    typeof key !== 'string' ||
    !/^[\w.-]+$/.test(key) ||
    key === token ||
    typeof objectId !== 'string' ||
    !/^[\w.-]+$/.test(objectId)
  ) {
    throw new Error('Invalid FileFerry upload destination.');
  }
  const base = part.slice(0, -'/part'.length);
  if (
    ticket.satelliteUriToCalculateHash !== base + '/hash' ||
    ticket.satelliteUriToFinishUpload !== base + '/finish'
  ) {
    throw new Error('Inconsistent FileFerry upload destination.');
  }
  return { base, key, objectId };
}

export default async function shareFile($, input) {
  const fileName = input.fileName?.trim();
  if (
    !fileName ||
    /[\p{Cc}<>:"/\\|?*]/u.test(fileName) ||
    /^\.{1,2}$/.test(fileName)
  ) {
    throw new Error(
      'Provide a file name without a path or reserved characters.'
    );
  }
  const days = String(input.keepForDays ?? '1').trim();
  const keepForDays = Number(days);
  if (!/^\d+$/.test(days) || keepForDays < 1 || keepForDays > 365) {
    throw new Error('Enter a whole number of days from 1 to 365.');
  }
  const direct = String(input.directDownload ?? false);
  if (!['true', 'false'].includes(direct))
    throw new Error('Choose a direct download option.');
  const password = input.password?.trim() ? input.password : undefined;
  const token = $.auth.data.uploadToken.trim();
  if (password?.trim() === token)
    throw new Error('Choose a separate download password.');
  const logoUri = input.logoUrl?.trim() || undefined;
  if (logoUri) {
    const url = URL.parse(logoUri);
    if (
      !url ||
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      /[\s\\]/.test(logoUri)
    ) {
      throw new Error('Provide an HTTPS logo URL without credentials.');
    }
  }
  const file = decode(input.content, input.encoding ?? 'text');
  const ticket = await request($, '/reserve', {
    fileName,
    length: file.length,
    daysToExpire: keepForDays,
    password,
    logoUri,
    whiteLabelId: direct === 'true' ? undefined : 'FileFerry',
  });

  // Only the short-lived upload token is sent to the assigned satellite.
  const target = uploadTarget(ticket, token);
  const { objectId } = target;
  const digest = createHash('sha256');
  for (let offset = 0; offset < file.length; offset += chunkSize) {
    const chunk = file.subarray(offset, offset + chunkSize);
    digest.update(chunk);
    await request(
      $,
      '/part',
      { objectId, offset, data: chunk.toString('base64') },
      target
    );
  }
  const { hash } = await request($, '/hash', { objectId }, target);
  if (typeof hash !== 'string' || hash.toLowerCase() !== digest.digest('hex')) {
    throw new Error(
      'FileFerry checksum mismatch. The upload was not finalized.'
    );
  }
  const { downloadUri } = await request($, '/finish', { objectId }, target);
  if (downloadUri !== target.base + '/download?id=' + objectId) {
    throw new Error('Unexpected FileFerry download link.');
  }
  return {
    downloadUrl: downloadUri,
    fileName,
    fileSize: file.length,
    keepForDays,
  };
}
