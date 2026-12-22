// 유료 묶음의 이용권 확인
// 카드 번호와 결제는 결제 서비스(Polar)가 다루고, 이 서버는 구매자가 받은 이용권 번호가 맞는지만 물어본다.
// 비밀 키가 필요 없는 확인 주소만 쓰므로 여기에는 결제 비밀 키를 넣지 않는다.
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const live = env => env.POLAR_ENV === 'production';
const api = env => env.POLAR_API || (live(env) ? 'https://api.polar.sh' : 'https://sandbox-api.polar.sh');
// 실제 판매를 켜려면 모두 채워야 하는 값. 하나라도 비면 판매는 꺼진 채로 있는다
const NEED = ['POLAR_ORG', 'PAY_LINK', 'PAY_PRICE'], NEED_LIVE = ['SELLER_NAME', 'SELLER_EMAIL', 'SELLER_PHONE', 'SELLER_ADDRESS', 'SELLER_BIZNO', 'GAME_RATING', 'GAME_RATING_NO'];
export const missing = env => [...NEED, ...(live(env) ? NEED_LIVE : [])].filter(k => !String(env[k] || '').trim());
export const selling = env => env.PAY_ON === '1' && !missing(env).length;

const hits = new Map();
function tooMany(ip){ const now = Date.now(), q = hits.get(ip); if (hits.size > 5000) hits.clear(); if (!q || now - q.t > 60000){ hits.set(ip, { t: now, n: 1 }); return false; } return ++q.n > 12; }

const enc = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
let hkey = null;
async function signer(env){ if (!hkey){ const s = await (await env.LEDGER.get(env.LEDGER.idFromName('main')).fetch('https://ledger/secret')).text(); hkey = await crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); } return hkey; }
async function makePass(env, items, h, days = 30){ const body = b64(enc.encode(JSON.stringify({ i: items, h, e: Date.now() + days * 86400e3 }))); return `${body}.${b64(await crypto.subtle.sign('HMAC', await signer(env), enc.encode(body)))}`; }
export async function verifyPass(env, pass){
  try { const [body, sig] = String(pass).split('.'); if (!sig || pass.length > 400 || !(await crypto.subtle.verify('HMAC', await signer(env), un64(sig), enc.encode(body)))) return null; const d = JSON.parse(new TextDecoder().decode(un64(body))); return d.e > Date.now() ? d : null; } catch (e){ return null; }
}
// 번호 하나를 여럿이 나눠 쓰지 못하게 새 기기는 1년에 열 대까지. 번호 자체가 아니라 되돌릴 수 없는 짧은 지문만 저장한다
const mark = async key => b64(await crypto.subtle.digest('SHA-256', enc.encode('street-heat:' + key))).slice(0, 16);
async function seat(env, h, old){
  const had = old && (await verifyPass(env, old)); if (had && had.h === h) return true;
  return (await (await env.LEDGER.get(env.LEDGER.idFromName('main')).fetch('https://ledger/seat', { method: 'POST', body: JSON.stringify({ h }) })).json()).ok;
}
// 이용권 번호 확인: 환불되거나 취소된 번호는 404로 돌아온다
async function askPolar(env, key){
  let r; try { r = await fetch(`${api(env)}/v1/customer-portal/license-keys/validate`, { method: 'POST', headers: { 'content-type': 'application/json', 'Polar-Version': '2026-10' }, body: JSON.stringify({ key, organization_id: env.POLAR_ORG, ...(env.POLAR_BENEFIT ? { benefit_id: env.POLAR_BENEFIT } : {}) }), signal: AbortSignal.timeout(8000) }); } catch (e){ return 'busy'; }
  if (r.status === 404 || r.status === 422) return 'invalid'; if (!r.ok) return 'busy'; let d; try { d = await r.json(); } catch (e){ return 'busy'; } return d && d.status === 'granted' ? 'ok' : 'invalid';
}
export async function payRoute(req, env, path){
  if (path === 'config'){ const on = selling(env); return json({ on, sandbox: !live(env), price: on ? env.PAY_PRICE : '', link: on ? env.PAY_LINK : '', missing: on ? [] : missing(env), switch: env.PAY_ON === '1' }); }
  if (path === 'key' && req.method === 'POST'){
    if (!String(env.POLAR_ORG || '').trim()) return json({ ok: false, why: 'off' }, 503); if (tooMany(req.headers.get('cf-connecting-ip') || 'local')) return json({ ok: false, why: 'slow' }, 429);
    let key = '', old = ''; try { const b = await req.json(); key = String(b.key || '').trim(); old = String(b.pass || ''); } catch (e){} if (!/^[\w-]{8,80}$/.test(key)) return json({ ok: false, why: 'invalid' }); const a = await askPolar(env, key);
    if (a !== 'ok') return json({ ok: false, why: a }, a === 'busy' ? 502 : 200);
    const h = await mark(key); if (!(await seat(env, h, old))) return json({ ok: false, why: 'many' });
    return json({ ok: true, items: ['supporter'], pass: await makePass(env, ['supporter'], h) });
  }
  return json({ ok: false, why: 'not found' }, 404);
}
