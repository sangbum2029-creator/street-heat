// 유료 상점: 주문을 만들고, 결제 승인을 받고, 산 물건을 지갑에 넣는다
// 카드 번호는 토스페이먼츠의 결제 창만 다룬다. 이 서버에는 주문 번호와 금액, 산 물건만 남는다
// 돈에 관한 값은 모두 서버가 정한다. 게임이 보낸 금액은 맞는지 견줘 보기만 한다
import CAT from './catalog.json';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const val = (env, k) => String(env[k] ?? '').trim();

// ---------- 상품 ----------
export const ITEMS = CAT.items, PACKS = CAT.packs.map(p => ({ ...p, has: p.has === '*' ? CAT.items.map(i => i.sku) : p.has }));
export const SKU = new Map([...ITEMS, ...PACKS].map(x => [x.sku, x]));
export const expand = L => { const S = new Set(); for (const s of L || []){ const q = SKU.get(s === 'supporter' ? 'pack:all' : s); if (!q) continue; S.add(q.sku); for (const h of q.has || []) S.add(h); } return [...S]; };

// ---------- 지금 어떤 상태로 파는가 ----------
// off   팔지 않는다
// demo  결제 키가 없을 때: 결제 창 없이 연습으로 사 본다 (돈이 나가지 않는다)
// test  토스페이먼츠 시험 키: 진짜 결제 창이 뜨지만 돈은 나가지 않는다
// live  실제 판매: 판매자 정보와 게임 등급까지 모두 채워야 켜진다
const NEED_LIVE = ['SELLER_NAME', 'SELLER_EMAIL', 'SELLER_PHONE', 'SELLER_ADDRESS', 'SELLER_BIZNO', 'GAME_RATING', 'GAME_RATING_NO'];
const keyKind = env => { const c = val(env, 'TOSS_CLIENT_KEY'), s = val(env, 'TOSS_SECRET_KEY'); if (!c || !s) return ''; const a = c.startsWith('live_'), b = s.startsWith('live_'); return a !== b ? 'mixed' : a ? 'live' : 'test'; };
export const missing = env => { const k = keyKind(env), L = ['TOSS_CLIENT_KEY', 'TOSS_SECRET_KEY'].filter(n => !val(env, n)); if (k === 'mixed') L.push('TOSS_CLIENT_KEY와 TOSS_SECRET_KEY의 종류가 달라요'); return [...L, ...(k === 'live' ? NEED_LIVE.filter(n => !val(env, n)) : [])]; };
export function payMode(env){
  const on = val(env, 'PAY_ON'), k = keyKind(env); if (on === '0' || (!on && val(env, 'MIRROR'))) return 'off';
  if (!k) return on === '1' ? 'off' : 'demo'; if (k === 'mixed') return 'off'; if (k === 'test') return 'test';
  return on === '1' && !missing(env).length ? 'live' : 'off';
}
export const refundDays = env => { const n = parseInt(val(env, 'REFUND_DAYS') || '7', 10); return n >= 7 && n <= 60 ? n : 7; };
const monthMax = env => { const n = parseInt(val(env, 'PAY_MONTH_MAX') || '70000', 10); return n >= 1000 ? n : 70000; };

// ---------- 너무 잦은 요청 막기 ----------
const hits = new Map();
function tooMany(req, kind, max){ const k = kind + (req.headers.get('cf-connecting-ip') || 'local'), now = Date.now(), q = hits.get(k); if (hits.size > 5000) hits.clear(); if (!q || now - q.t > 60000){ hits.set(k, { t: now, n: 1 }); return false; } return ++q.n > max; }

// ---------- 서명한 이용권: 온라인에서 유료 꾸미기를 쓸 때 방 서버가 확인한다 ----------
const enc = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const store = env => env.LEDGER.get(env.LEDGER.idFromName('main'), { locationHint: 'apac-ne' });
const ask = async (env, path, body) => (await store(env).fetch('https://ledger' + path, { method: 'POST', body: JSON.stringify(body || {}) })).json();
let hkey = null;
async function signer(env){ if (!hkey){ const s = await (await store(env).fetch('https://ledger/secret')).text(); hkey = await crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); } return hkey; }
async function makePass(env, items, h, days = 30){ const body = b64(enc.encode(JSON.stringify({ i: items, h, e: Date.now() + days * 86400e3 }))); return `${body}.${b64(await crypto.subtle.sign('HMAC', await signer(env), enc.encode(body)))}`; }
export async function verifyPass(env, pass){
  try { const [body, sig] = String(pass).split('.'); if (!sig || pass.length > 1600 || !(await crypto.subtle.verify('HMAC', await signer(env), un64(sig), enc.encode(body)))) return null; const d = JSON.parse(new TextDecoder().decode(un64(body))); return d.e > Date.now() ? d : null; } catch (e){ return null; }
}
const mark = async (kind, s) => b64(await crypto.subtle.digest('SHA-256', enc.encode('street-heat:' + kind + ':' + s)));
const walletOk = w => typeof w === 'string' && /^[\w-]{22,80}$/.test(w);
const newId = () => b64(crypto.getRandomValues(new Uint8Array(15)));

// ---------- 토스페이먼츠 ----------
async function toss(env, path, body, idem){
  const h = { authorization: 'Basic ' + btoa(val(env, 'TOSS_SECRET_KEY') + ':'), 'content-type': 'application/json' }; if (idem) h['idempotency-key'] = idem;
  try { const r = await fetch((val(env, 'TOSS_API') || 'https://api.tosspayments.com') + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) }); return { ok: r.ok, status: r.status, d: await r.json().catch(() => ({})) }; }
  catch (e){ return { ok: false, status: 0, d: { code: 'NETWORK' } }; }
}
const PAID = 'DONE', WAIT = 'WAITING_FOR_DEPOSIT', GONE = new Set(['CANCELED', 'PARTIAL_CANCELED', 'ABORTED', 'EXPIRED']);
const brief = d => ({ m: String(d.method || '').slice(0, 20), at: Date.parse(d.approvedAt || '') || Date.now(), rc: /^https:\/\//.test(d.receipt?.url || '') ? d.receipt.url : '' });
// 토스페이먼츠에 저장된 결제 상태를 주문에 옮겨 적는다. 알림이 보낸 말은 믿지 않고 직접 물어본다
async function sync(env, id, amt){
  const r = await toss(env, '/v1/payments/orders/' + encodeURIComponent(id)); if (!r.ok) return null; const d = r.d;
  if (d.status === PAID && Number(d.totalAmount) === amt) return ask(env, '/pay/set', { o: id, st: 'paid', pk: d.paymentKey, ...brief(d) });
  if (GONE.has(d.status)) return ask(env, '/pay/set', { o: id, st: d.status === 'CANCELED' || d.status === 'PARTIAL_CANCELED' ? 'refunded' : 'failed' }); return null;
}

// ---------- 주소마다 하는 일 ----------
async function mine(env, w, ctx){
  const mode = payMode(env), r = await ask(env, '/pay/mine', { w, live: keyKind(env) === 'live' });
  if (ctx && r.stale) for (const [id, amt] of r.stale.slice(0, 3)) ctx.waitUntil(sync(env, id, amt).catch(() => {}));
  const items = expand(r.items); return { ok: true, mode, items, skus: r.items || [], orders: r.orders || [], code: r.code || '', days: refundDays(env), pass: items.length ? await makePass(env, r.items, w.slice(0, 16)) : '' };
}
export async function payRoute(req, env, path, ctx){
  const mode = payMode(env);
  // on, price, link는 예전 화면이 읽던 이름이라 꺼짐으로 남겨 둔다
  if (path === 'config') return json({ mode, polar: polarOn(env) ? { price: val(env, 'PAY_PRICE'), link: val(env, 'PAY_LINK') } : null, max: monthMax(env), days: refundDays(env), missing: mode === 'off' && val(env, 'PAY_ON') === '1' ? missing(env) : [], on: false, sandbox: true, price: '', link: '' });
  if (req.method !== 'POST') return json({ ok: false, why: 'method' }, 405);
  let b; try { const t = await req.text(); if (t.length > 4000) throw 0; b = JSON.parse(t); } catch (e){ return json({ ok: false, why: 'bad' }, 400); } if (!b || typeof b !== 'object') return json({ ok: false, why: 'bad' }, 400);
  if (path === 'hook'){ // 토스페이먼츠가 결제 상태가 바뀌었다고 알려 줄 때
    const id = String(b.data?.orderId || b.orderId || ''); if (tooMany(req, 'hook', 120) || !/^sh_[\w-]{10,60}$/.test(id)) return json({ ok: true }); const o = await ask(env, '/pay/peek', { o: id }); if (o.ok && o.mode !== 'demo') await sync(env, id, o.amt); return json({ ok: true });
  }
  if (!walletOk(b.wallet)) return json({ ok: false, why: 'wallet' }, 400); const w = await mark('wallet', b.wallet);
  if (path === 'mine'){ if (tooMany(req, 'mine', 60)) return json({ ok: false, why: 'slow' }, 429); return json(await mine(env, w, ctx)); }
  if (path === 'order'){
    if (mode === 'off') return json({ ok: false, why: 'off' }); if (tooMany(req, 'order', 15)) return json({ ok: false, why: 'slow' }, 429); const q = SKU.get(String(b.sku || '')); if (!q) return json({ ok: false, why: 'sku' });
    const r = await ask(env, '/pay/new', { w, o: 'sh_' + newId(), sku: q.sku, amt: q.p, mode, max: monthMax(env), has: q.has || [q.sku], code: newId() }); if (!r.ok) return json(r);
    return json({ ok: true, orderId: r.o, amount: q.p, name: b.lang === 'en' ? q.en : q.n, mode, dup: r.dup, clientKey: mode === 'demo' ? '' : val(env, 'TOSS_CLIENT_KEY'), customerKey: 'c_' + (await mark('customer', b.wallet)).slice(0, 40) });
  }
  const id = String(b.orderId || ''); if (['demo', 'confirm', 'refund'].includes(path) && !/^sh_[\w-]{10,60}$/.test(id)) return json({ ok: false, why: 'order' });
  if (path === 'demo'){ // 결제 키가 아직 없을 때만 되는 연습 결제
    if (mode !== 'demo') return json({ ok: false, why: 'off' }); const t = await ask(env, '/pay/take', { w, o: id, amt: Number(b.amount), mode: 'demo' }); if (!t.ok) return json(t); if (!t.done) await ask(env, '/pay/set', { o: id, st: 'paid', m: '연습 결제', at: Date.now(), rc: '' }); return json({ ok: true, sku: t.sku, demo: true });
  }
  if (path === 'confirm'){
    if (mode !== 'test' && mode !== 'live') return json({ ok: false, why: 'off' }); if (tooMany(req, 'confirm', 20)) return json({ ok: false, why: 'slow' }, 429); const pk = String(b.paymentKey || ''); if (!pk || pk.length > 200 || /[^\x21-\x7e]/.test(pk)) return json({ ok: false, why: 'key' });
    // 금액이 주문과 다르면 승인하지 않는다. 승인하지 않은 결제는 돈이 나가지 않고 사라진다
    const t = await ask(env, '/pay/take', { w, o: id, amt: Number(b.amount), pk, mode }); if (!t.ok) return json(t); if (t.done) return json({ ok: true, sku: t.sku, rc: t.rc });
    const r = await toss(env, '/v1/payments/confirm', { paymentKey: pk, orderId: id, amount: t.amt }, 'p-' + id);
    if (r.ok && r.d.status === PAID && Number(r.d.totalAmount) === t.amt){ const x = brief(r.d); await ask(env, '/pay/set', { o: id, st: 'paid', pk, ...x }); return json({ ok: true, sku: t.sku, rc: x.rc }); }
    if (r.ok && r.d.status === WAIT){ await ask(env, '/pay/set', { o: id, st: 'wait', pk }); return json({ ok: false, why: 'wait', bank: `${r.d.virtualAccount?.bankCode || ''} ${r.d.virtualAccount?.accountNumber || ''}`.trim() }); }
    // 응답을 못 받았거나 이미 처리된 결제라면 실제로 어떻게 됐는지 다시 물어본다
    if (!r.status || r.status >= 500 || r.d.code === 'ALREADY_PROCESSED_PAYMENT'){ const s = await sync(env, id, t.amt); if (s && s.st === 'paid') return json({ ok: true, sku: t.sku, rc: s.rc || '' }); if (!r.status || r.status >= 500) return json({ ok: false, why: 'busy' }, 502); }
    await ask(env, '/pay/set', { o: id, st: 'failed' }); return json({ ok: false, why: 'fail', code: String(r.d.code || '').slice(0, 60), msg: String(r.d.message || '').slice(0, 200) });
  }
  if (path === 'refund'){
    if (tooMany(req, 'refund', 10)) return json({ ok: false, why: 'slow' }, 429); const t = await ask(env, '/pay/back', { w, o: id, days: refundDays(env) }); if (!t.ok) return json(t);
    if (t.mode !== 'demo'){ const r = await toss(env, `/v1/payments/${encodeURIComponent(t.pk)}/cancel`, { cancelReason: '구매자 요청 (게임 안에서 환불)' }, 'c-' + id); const done = r.ok ? r.d.status === 'CANCELED' : r.d.code === 'ALREADY_CANCELED_PAYMENT'; if (!done){ await ask(env, '/pay/set', { o: id, st: 'paid', keep: true }); return json({ ok: false, why: r.status && r.status < 500 ? 'fail' : 'busy', msg: String(r.d.message || '').slice(0, 200) }); } }
    await ask(env, '/pay/set', { o: id, st: 'refunded' }); return json(await mine(env, w));
  }
  if (path === 'move'){ // 다른 기기에서 산 물건 가져오기: 옮기기 번호 또는 Polar 이용권 번호
    if (tooMany(req, 'move', 8)) return json({ ok: false, why: 'slow' }, 429); const code = String(b.code || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (/^SH[0-9A-Z]{12}$/.test(code)){ const r = await ask(env, '/pay/move', { w, code: code.slice(2) }); return json(r.ok ? await mine(env, w) : r); }
    const key = String(b.code || '').trim(); if (!polarOn(env) || !/^[\w-]{8,80}$/.test(key)) return json({ ok: false, why: 'code' }); const a = await askPolar(env, key); if (a !== 'ok') return json({ ok: false, why: a === 'busy' ? 'busy' : 'code' });
    const r = await ask(env, '/pay/key', { w, h: (await mark('polar', key)).slice(0, 24), code: newId() }); return json(r.ok ? await mine(env, w) : r);
  }
  return json({ ok: false, why: 'not found' }, 404);
}

// ---------- 해외 판매(선택): Polar 이용권 번호. 환불되거나 취소된 번호는 404로 돌아온다 ----------
const polarOn = env => val(env, 'PAY_ON') === '1' && ['POLAR_ORG', 'PAY_LINK', 'PAY_PRICE'].every(k => val(env, k)) && (val(env, 'POLAR_ENV') !== 'production' || NEED_LIVE.every(k => val(env, k)));
async function askPolar(env, key){
  const api = val(env, 'POLAR_API') || (val(env, 'POLAR_ENV') === 'production' ? 'https://api.polar.sh' : 'https://sandbox-api.polar.sh');
  let r; try { r = await fetch(`${api}/v1/customer-portal/license-keys/validate`, { method: 'POST', headers: { 'content-type': 'application/json', 'Polar-Version': '2026-10' }, body: JSON.stringify({ key, organization_id: val(env, 'POLAR_ORG'), ...(val(env, 'POLAR_BENEFIT') ? { benefit_id: val(env, 'POLAR_BENEFIT') } : {}) }), signal: AbortSignal.timeout(8000) }); } catch (e){ return 'busy'; }
  if (r.status === 404 || r.status === 422) return 'invalid'; if (!r.ok) return 'busy'; let d; try { d = await r.json(); } catch (e){ return 'busy'; } return d && d.status === 'granted' ? 'ok' : 'invalid';
}
