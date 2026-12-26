import test from 'node:test';
import assert from 'node:assert/strict';
import { app, render, settings } from './server.mjs';

const openai = settings({ OPENAI_API_KEY: 'fake' });
const reply = (content, finish_reason = 'stop') => Response.json({ choices: [{ finish_reason, message: { content } }] });
const input = { source: 'I have 2 options.', task: 'translate', style: 'everyday', spoken: false };
test('invalid inputs and missing keys stop before calling the model', async () => {
  assert.equal((await render(input, settings({})))[0], 503);
  for (const change of [{ source: ' ' }, { style: 'unknown' }, { style: 'reflection' }, { preference: 'a'.repeat(401) }]) {
    assert.equal((await render({ ...input, ...change }, openai))[0], 400);
  }
});
test('local interface and complete API flow with simulated model', async t => {
  const server = app(openai, async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions');
    const body = JSON.parse(options.body);
    const [system, user] = body.messages;
    assert.equal(options.headers.Authorization, 'Bearer fake');
    assert.equal(body.store, false);
    assert.match(system.content, /Do not force Spanglish/);
    assert.match(system.content, /callejero natural/);
    assert.match(system.content, /Explica/);
    assert.match(system.content, /sin dígitos/);
    assert.equal(JSON.parse(user.content).preferencia, 'Fluye');
    return reply('<think>2 choices</think>\nTengo dos opciones.');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  assert.match(await (await fetch(base)).text(), /Dímelo/);
  assert.deepEqual(await (await fetch(base + '/status')).json(), { ready: true, provider: 'OpenAI', max: 60000 });
  const response = await fetch(base + '/translate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, task: 'explain', style: 'calle', spoken: true, preference: 'Fluye' })
  });
  assert.deepEqual(await response.json(), { text: 'Tengo dos opciones.' });
});
test('rejects incomplete responses and digits in dictation', async () => {
  for (const reason of ['stop', 'length']) {
    const fake = async () => reply('2', reason);
    assert.equal((await render({ ...input, spoken: reason === 'stop' }, openai, fake))[0], 502);
  }
});
test('other providers use their own settings and never receive the OpenAI key', async () => {
  const local = settings({ OPENAI_API_KEY: 'secret', AI_BASE_URL: 'http://127.0.0.1:1234/v1/', AI_MODEL: 'small' });
  assert.equal(local.provider, 'local');
  const [status] = await render(input, local, async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:1234/v1/chat/completions');
    assert.equal(options.headers.Authorization, undefined);
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'small');
    assert.equal('store' in body, false);
    return reply('Tengo 2 opciones.');
  });
  assert.equal(status, 200);
  assert.equal(settings({ AI_BASE_URL: 'http://127.0.0.1:1234/v1' }).ready, false);
});
test('provider errors show the number and reason without leaking the key', async () => {
  const fail = body => async () => new Response(body, { status: 503 });
  const gemini = JSON.stringify([{ error: { code: 503, message: 'The model is\n overloaded. key fake' } }]);
  const [status, { error }] = await render(input, openai, fail(gemini));
  assert.equal(status, 502);
  assert.match(error, /^Error 503\./);
  assert.match(error, /Razón: The model is overloaded\. key \[clave\]$/);
  assert.match((await render(input, openai, fail('')))[1].error, /^Error 503\.(?!.*Razón)/);
  assert.ok((await render(input, openai, fail('x'.repeat(5000))))[1].error.length < 500);
});
test('long texts are sent whole, and only texts over the limit are refused', async t => {
  let received = 0;
  const server = app(openai, async (url, options) => {
    received = JSON.parse(JSON.parse(options.body).messages[1].content).texto.length;
    return reply('Listo.');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const send = source => fetch('http://127.0.0.1:' + server.address().port + '/translate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...input, source })
  });
  assert.equal((await send('é'.repeat(60000))).status, 200);
  assert.equal(received, 60000);
  const refused = await send('é'.repeat(60001));
  assert.equal(refused.status, 400);
  assert.match((await refused.json()).error, /60001/);
});
