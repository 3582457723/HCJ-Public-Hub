import { randomUUID } from 'node:crypto';
import { mkdir, open, readFile, readdir, rename, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dataDirectory = resolve(process.env.DATA_DIR || join(root, '.data'));
const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 4173);
const bodyLimit = 512 * 1024;
const categories = new Set([
  'animation', 'button', 'background', 'loading', 'error', 'header', 'footer', 'glow',
]);
const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/snippets.js', ['snippets.js', 'text/javascript; charset=utf-8']],
  ['/favicon.svg', ['favicon.svg', 'image/svg+xml']],
]);

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function send(response, status, content, type, headers = {}) {
  response.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(content),
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  response.end(content);
}

function sendJson(response, status, data, headers = {}) {
  send(response, status, JSON.stringify(data), 'application/json; charset=utf-8', {
    'Cache-Control': 'no-store',
    ...headers,
  });
}

async function readJson(request) {
  const contentType = request.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    request.resume();
    throw new RequestError(415, 'JSON 形式で送信してください。');
  }

  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > bodyLimit) {
      request.resume();
      throw new RequestError(413, '送信内容が大きすぎます。');
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RequestError(400, 'JSON の形式を確認してください。');
  }
}

function validateSnippet(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new RequestError(400, '作品の情報を入力してください。');
  }

  function readField(key, label, maxLength, trim = true) {
    const value = data[key] ?? '';
    if (typeof value !== 'string') {
      throw new RequestError(400, `${label}は文字列で入力してください。`);
    }
    const field = trim ? value.trim() : value;
    if (field.length > maxLength) {
      throw new RequestError(400, `${label}は${maxLength.toLocaleString('ja-JP')}文字以内で入力してください。`);
    }
    return field;
  }

  const title = readField('title', 'タイトル', 64);
  if (!title) throw new RequestError(400, 'タイトルを入力してください。');
  const { category } = data;
  if (!categories.has(category)) throw new RequestError(400, 'カテゴリを選択してください。');

  const description = readField('description', '説明', 240);
  const author = readField('author', '作者名', 32) || '匿名';
  const html = readField('html', 'HTML', 20_000, false);
  const css = readField('css', 'CSS', 20_000, false);
  const js = readField('js', 'JavaScript', 20_000, false);
  if (!html.trim() && !css.trim() && !js.trim()) {
    throw new RequestError(400, 'HTML、CSS、JavaScript のいずれかにコードを入力してください。');
  }

  return { title, category, description, html, css, js, author };
}

async function listSnippets() {
  let files;
  try {
    files = await readdir(dataDirectory);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const snippets = [];
  for (const file of files) {
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.json$/.test(file)) continue;
    snippets.push(JSON.parse(await readFile(join(dataDirectory, file), 'utf8')));
  }
  return snippets.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

async function saveSnippet(data) {
  await mkdir(dataDirectory, { recursive: true, mode: 0o700 });
  const snippet = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
  const path = join(dataDirectory, `${snippet.id}.json`);
  const pendingPath = `${path}.tmp`;
  const file = await open(pendingPath, 'wx', 0o600);

  try {
    try {
      await file.writeFile(JSON.stringify(snippet));
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(pendingPath, path);
  } catch (error) {
    await rm(pendingPath, { force: true });
    throw error;
  }

  return snippet;
}

function methodNotAllowed(response, allow) {
  sendJson(response, 405, { error: 'このリクエスト方法は利用できません。' }, { Allow: allow });
}

async function route(request, response) {
  const path = request.url.split('?', 1)[0];
  if (path === '/api/snippets') {
    if (request.method === 'GET' || request.method === 'HEAD') {
      sendJson(response, 200, await listSnippets());
    } else if (request.method === 'POST') {
      const payload = validateSnippet(await readJson(request));
      sendJson(response, 201, await saveSnippet(payload));
    } else {
      methodNotAllowed(response, 'GET, HEAD, POST');
    }
    return;
  }

  const asset = staticFiles.get(path);
  if (!asset) {
    sendJson(response, 404, { error: 'ページが見つかりません。' });
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    methodNotAllowed(response, 'GET, HEAD');
    return;
  }

  const [file, type] = asset;
  const content = await readFile(join(root, file)).catch((error) => {
    if (error.code === 'ENOENT') throw new RequestError(404, 'ページが見つかりません。');
    throw error;
  });
  const body = file === 'index.html'
    ? content.toString('utf8').replace('data-storage="local"', 'data-storage="server"')
    : content;
  send(response, 200, body, type, { 'Cache-Control': 'no-cache' });
}

const server = createServer(async (request, response) => {
  try {
    await route(request, response);
  } catch (error) {
    if (error instanceof RequestError) {
      sendJson(response, error.status, { error: error.message });
      return;
    }
    console.error(error);
    sendJson(response, 500, { error: '処理中にエラーが発生しました。' });
  }
});

server.listen(port, host, () => {
  console.log(`HCJ Public Hub listening on port ${server.address().port}`);
});
