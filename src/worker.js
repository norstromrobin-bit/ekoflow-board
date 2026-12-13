// Login for ekoflow.cloud: HTTP Basic auth in front of the static files.
// Only a SHA-256 hash of the password is stored here. To change it, replace PASSWORD_SHA256
// (printf '%s' 'new-password' | sha256sum), or set a Worker secret PASSWORD_SHA256, which takes precedence.
const USER = 'ryan@ekoflow.co.uk';
const PASSWORD_SHA256 = '531c98ff160ec5f229bb9f23a0ab3384e8b9ad42aa33a6aaa119eae2fde6a886';

async function sha256Hex(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function challenge() {
  return new Response('Login required for the EkoFlow engineer points board.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="EkoFlow engineer points", charset="UTF-8"', 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

export default {
  async fetch(request, env) {
    const auth = request.headers.get('Authorization') || '';
    if (!auth.startsWith('Basic ')) return challenge();
    let decoded = '';
    try { decoded = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0))); } catch { return challenge(); }
    const i = decoded.indexOf(':');
    if (i < 0) return challenge();
    const user = decoded.slice(0, i).trim().toLowerCase();
    const hash = await sha256Hex(decoded.slice(i + 1));
    const want = (env.PASSWORD_SHA256 || PASSWORD_SHA256).toLowerCase();
    if (user !== USER || !sameText(hash, want)) return challenge();
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.set('Cache-Control', request.url.endsWith('board.json') ? 'no-store' : 'private, no-cache');
    return out;
  }
};
