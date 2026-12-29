const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

// Arquivo de config isolado para os testes (nao toca no config.json real)
process.env.CONFIG_FILE = path.join(os.tmpdir(), 'signflow-test-config.json');
process.env.ADMIN_PASSWORD = 'segredo-teste';

const app = require('../server.js');

let server;
let base;

before(async () => {
  await fs.rm(process.env.CONFIG_FILE, { force: true });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await fs.rm(process.env.CONFIG_FILE, { force: true });
});

test('GET /health responde status healthy', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.status, 'healthy');
});

test('GET / serve a pagina inicial', async () => {
  const res = await fetch(`${base}/`);
  assert.strictEqual(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes('<html') || html.includes('<!DOCTYPE'));
});

test('GET /assets/js/app.js serve o arquivo estatico', async () => {
  const res = await fetch(`${base}/assets/js/app.js`);
  assert.strictEqual(res.status, 200);
});

test('GET /api/config sem arquivo devolve configuracao padrao', async () => {
  const res = await fetch(`${base}/api/config`);
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.companies));
  assert.ok(body.companies.length > 0);
});

test('POST /api/config valida o corpo e salva', async () => {
  const config = { companies: [{ name: 'Empresa X', colors: { title: '#000000' } }] };
  const post = await fetch(`${base}/api/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  assert.strictEqual(post.status, 200);
  const get = await fetch(`${base}/api/config`);
  const body = await get.json();
  assert.deepStrictEqual(body.companies, config.companies);
});

test('POST /api/config rejeita corpo invalido com 400', async () => {
  const res = await fetch(`${base}/api/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nope: true })
  });
  assert.strictEqual(res.status, 400);
});

test('arquivos internos nao sao expostos estaticamente', async () => {
  // /server.js nao pode devolver o codigo-fonte do servidor
  const res = await fetch(`${base}/server.js`);
  const text = await res.text();
  assert.ok(!text.includes("require('express')"), 'server.js vazou pelo estatico');
  // /config.json nao pode devolver JSON interno
  const cfg = await fetch(`${base}/config.json`);
  const cfgText = await cfg.text();
  assert.ok(!cfgText.includes('"companies"') || !cfgText.trim().startsWith('{'),
    'config.json vazou pelo estatico');
});
