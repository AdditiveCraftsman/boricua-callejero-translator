import test from 'node:test';
import assert from 'node:assert/strict';
import { app, render } from './server.mjs';

const input = { source: 'I have 2 options.', task: 'translate', style: 'everyday', spoken: false };
test('invalid inputs and missing keys stop before calling the model', async () => {
  assert.equal((await render(input, ''))[0], 503);
  for (const change of [{ source: ' ' }, { style: 'unknown' }, { style: 'reflection' }, { preference: 'a'.repeat(401) }]) {
    assert.equal((await render({ ...input, ...change }, 'fake'))[0], 400);
  }
});
test('local interface and complete API flow with simulated model', async t => {
  const server = app('fake', async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(options.body);
    assert.equal(body.store, false);
    assert.match(body.instructions, /Do not force Spanglish/);
    assert.match(body.instructions, /callejero natural/);
    assert.match(body.instructions, /Explica/);
    assert.match(body.instructions, /sin dígitos/);
    assert.equal(JSON.parse(body.input).preferencia, 'Fluye');
    return Response.json({ status: 'completed', output: [{type:'reasoning'}, {
      content: [{ type: 'output_text', text: 'Tengo dos opciones.' }]
    }] });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  assert.match(await (await fetch(base)).text(), /Dímelo/);
  assert.deepEqual(await (await fetch(base + '/status')).json(), { ready: true });
  const response = await fetch(base + '/translate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, task: 'explain', style: 'calle', spoken: true, preference: 'Fluye' })
  });
  assert.deepEqual(await response.json(), { text: 'Tengo dos opciones.' });
});
test('rejects incomplete responses and digits in dictation', async () => {
  for (const status of ['completed', 'incomplete']) {
    const fake = async () => Response.json({ status, output: [{ content: [{ type: 'output_text', text: '2' }] }] });
    assert.equal((await render({ ...input, spoken: status === 'completed' }, 'fake', fake))[0], 502);
  }
});
