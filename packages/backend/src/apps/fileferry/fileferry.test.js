import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import nock from 'nock';
import processActionStep from '@/engine/action/process.js';
import { createFlow } from '@/factories/flow.js';
import { createStep } from '@/factories/step.js';
import { createConnection } from '@/factories/connection.js';
import { createExecution } from '@/factories/execution.js';
import globalVariable from '@/engine/global-variable.js';
import getApp from '@/helpers/get-app.js';

const api = 'https://gateway.ephemeral-files.appcache.net';
const satellite = 'https://eu1.ephemeral-files.appcache.net';
const path = '/v1/files';
const base = satellite + path;
const ticket = {
  success: true,
  objectId: 'example',
  satelliteToken: 'temporary',
  satelliteUriToUploadParts: base + '/part',
  satelliteUriToCalculateHash: base + '/hash',
  satelliteUriToFinishUpload: base + '/finish',
};
const file = { fileName: 'report.csv', content: 'a,b\r\n1,2\r\n' };

async function context(parameters = {}) {
  const app = await getApp('fileferry', false);
  return globalVariable({
    app,
    connection: {
      formattedData: { screenName: 'Reports', uploadToken: 'account' },
    },
    step: { parameters },
  });
}

async function run($, key = 'shareFile') {
  await $.app.actions.find((action) => action.key === key).run($);
  return $.actionOutput.data.raw;
}

function gateway() {
  return nock(api).matchHeader('x-api-key', 'account');
}

function upload() {
  return nock(satellite).matchHeader('x-api-key', 'temporary');
}

describe('FileFerry', () => {
  it('verifies a connection and returns only the two credit balances', async () => {
    const $ = await context();
    const credits = {
      remainingStorageByteDays: 0,
      remainingBandwidthBytes: 500,
    };
    const scope = gateway()
      .get(path + '/quota')
      .times(3)
      .reply(200, {
        success: true,
        ...credits,
        internal: 'hidden',
      });
    $.auth.set = vi.fn();
    await $.app.auth.verifyCredentials($);
    expect($.auth.set).toHaveBeenCalledWith($.auth.data);
    expect(await $.app.auth.isStillVerified($)).toBe(true);
    expect(await run($, 'getCredits')).toEqual(credits);
    scope.done();
  });

  it('maps binary HTTP Request output through a saved flow with a FileFerry connection', async () => {
    const flow = await createFlow();
    const flowId = flow.id;
    const connection = await createConnection({
      userId: flow.userId,
      key: 'fileferry',
      formattedData: { screenName: 'Reports', uploadToken: 'account' },
    });
    const execution = await createExecution({ flowId });
    const action = {
      flowId,
      type: 'action',
      appKey: 'fileferry',
      connectionId: connection.id,
    };
    const credits = await createStep({ ...action, key: 'getCredits' });
    const source = await createStep({
      flowId,
      type: 'action',
      appKey: 'http-request',
      key: 'customRequest',
      parameters: {
        method: 'GET',
        url: 'https://example.org/data.bin',
        headers: [],
      },
    });
    const share = await createStep({
      ...action,
      key: 'shareFile',
      parameters: {
        fileName: 'data.bin',
        encoding: 'base64',
        content: '{{step.' + source.id + '.data}}',
      },
    });
    const bytes = Buffer.from([0, 1, 255, 128]);
    const downloadUri = base + '/download?id=example';
    nock('https://example.org')
      .head('/data.bin')
      .reply(200, '', { 'content-type': 'application/octet-stream' })
      .get('/data.bin')
      .reply(200, bytes);
    gateway()
      .get(path + '/quota')
      .reply(200, {
        success: true,
        remainingStorageByteDays: 10,
        remainingBandwidthBytes: 20,
      })
      .post(path + '/reserve')
      .reply(200, ticket);
    upload()
      .post(path + '/part', {
        objectId: 'example',
        offset: 0,
        data: bytes.toString('base64'),
      })
      .reply(200, { success: true })
      .post(path + '/hash')
      .reply(200, {
        success: true,
        hash: createHash('sha256').update(bytes).digest('hex'),
      })
      .post(path + '/finish')
      .reply(200, { success: true, downloadUri });
    const execute = async (step) => {
      const { executionStep } = await processActionStep({
        flow,
        stepId: step.id,
        executionId: execution.id,
      });
      expect(executionStep.errorDetails).toBeFalsy();
      return executionStep.dataOut;
    };
    expect((await execute(credits)).remainingStorageByteDays).toBe(10);
    expect((await execute(source)).data).toBe(bytes.toString('base64'));
    expect((await execute(share)).downloadUrl).toBe(downloadUri);
  });

  it.each([401, 402, 429, 500])(
    'hides upstream error details on HTTP %i',
    async (status) => {
      const $ = await context();
      gateway()
        .get(path + '/quota')
        .reply(status, { error: 'secret' });
      const error = await run($, 'getCredits').catch((e) => e);
      expect(error).toBeInstanceOf(Error);
      expect(error.message).not.toContain('secret');
      expect(error.response).toBeUndefined();
    }
  );

  it('blocks absolute endpoints and redirects on the shared API action', async () => {
    const $ = await context({
      method: 'get',
      endpoint: 'https://example.org/quota',
    });
    await expect(run($, 'apiRequest')).rejects.toThrow(/relative/);
    $.step.parameters.endpoint = '/quota';
    const redirect = gateway()
      .get(path + '/quota')
      .reply(302, '', { Location: 'https://example.org/' });
    await expect(run($, 'apiRequest')).rejects.toThrow();
    redirect.done();
  });

  it.each([
    { fileName: '../test' },
    { keepForDays: '0' },
    { keepForDays: '366' },
    { keepForDays: '1.5' },
    { encoding: 'base64', content: '???' },
    { password: 'account' },
    { logoUrl: 'http://example.org' },
    { content: '' },
    { directDownload: 'maybe' },
  ])('rejects invalid input %o before reserving storage', async (input) => {
    const $ = await context({ ...file, ...input });
    const request = vi.spyOn($.http, 'request');
    await expect(run($)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });

  it('shares text with safe defaults and returns only the link and metadata', async () => {
    const $ = await context({ ...file, password: '   ' });
    const bytes = Buffer.from(file.content);
    const downloadUrl = base + '/download?id=example';
    const reserve = gateway()
      .post(path + '/reserve', {
        fileName: file.fileName,
        daysToExpire: 1,
        length: bytes.length,
        whiteLabelId: 'FileFerry',
      })
      .reply(200, ticket);
    const parts = upload()
      .post(path + '/part', {
        objectId: 'example',
        offset: 0,
        data: bytes.toString('base64'),
      })
      .reply(200, { success: true })
      .post(path + '/hash', { objectId: 'example' })
      .reply(200, {
        success: true,
        hash: createHash('sha256').update(bytes).digest('hex'),
      })
      .post(path + '/finish', { objectId: 'example' })
      .reply(200, { success: true, downloadUri: downloadUrl });
    expect(await run($)).toEqual({
      downloadUrl,
      fileSize: bytes.length,
      fileName: file.fileName,
      keepForDays: 1,
    });
    reserve.done();
    parts.done();
  });

  it('uploads binary parts with the requested options and stops on a checksum mismatch', async () => {
    const size = 4 * 1024 * 1024;
    const data = Buffer.alloc(size + 1, 255);
    const $ = await context({
      fileName: 'test.bin',
      content: data.toString('base64'),
      encoding: 'base64',
      directDownload: 'true',
      keepForDays: '365',
      password: 'file-only',
      logoUrl: 'https://example.org/logo.png',
    });
    const reserve = gateway()
      .post(path + '/reserve', {
        fileName: 'test.bin',
        daysToExpire: 365,
        length: data.length,
        password: 'file-only',
        logoUri: 'https://example.org/logo.png',
      })
      .reply(200, ticket);
    const parts = upload()
      .post(
        path + '/part',
        (body) =>
          body.offset === 0 &&
          Buffer.from(body.data, 'base64').equals(data.subarray(0, size))
      )
      .reply(200, { success: true })
      .post(path + '/part', { objectId: 'example', offset: size, data: '/w==' })
      .reply(200, { success: true })
      .post(path + '/hash')
      .reply(200, { success: true, hash: 'wrong' });
    await expect(run($)).rejects.toThrow(/checksum/);
    reserve.done();
    parts.done();
  });

  it.each([
    { satelliteToken: 'account' },
    { satelliteUriToUploadParts: 'https://example.org/v1/files/part' },
    { satelliteUriToFinishUpload: 'https://example.org/v1/files/finish' },
  ])('rejects an inconsistent upload ticket %o', async (changes) => {
    const $ = await context(file);
    gateway()
      .post(path + '/reserve')
      .reply(200, { ...ticket, ...changes });
    await expect(run($)).rejects.toThrow(/destination/);
  });
});
