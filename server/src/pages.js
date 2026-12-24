// 주문서, 결제 결과, 상점 안내(약관, 환불, 개인정보), 재미 지표 페이지
import { payMode, refundDays, SKU } from './pay.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const js = o => JSON.stringify(o).replace(/</g, '\\u003c');
const won = (n, en) => en ? '₩' + n.toLocaleString('en-US') : n.toLocaleString('ko-KR') + '원';
const CSS = `@font-face{font-family:"Black Han Sans";font-display:swap;src:url(/fonts/BlackHanSans.woff2) format("woff2")}*{box-sizing:border-box}body{margin:0;background:#f5eedd;color:#1c1a17;font:17px/1.7 "Noto Sans KR",system-ui,sans-serif;word-break:keep-all}main{max-width:760px;margin:0 auto;padding:30px 22px 60px}main.o{max-width:560px}h1{font:400 42px/1.15 "Black Han Sans",sans-serif;margin:0 0 18px}h2{font:400 24px/1.3 "Black Han Sans",sans-serif;margin:34px 0 8px;padding-top:14px;border-top:2px solid}a{color:#b8301a;text-underline-offset:4px}table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid #cdbf9f;padding:9px 6px;text-align:left;vertical-align:top}th{width:11em;font-weight:700}.n td{text-align:right}.n th{width:auto}
.it{display:flex;align-items:center;gap:16px;border-top:2px solid;border-bottom:2px solid;padding:14px 0}.it img{width:84px;height:106px;object-fit:contain;flex:none}.it div{flex:1;min-width:0}.it b{display:block;font:400 25px/1.2 "Black Han Sans",sans-serif}.it span{font-size:15px;color:#645c4e}.it strong{font:400 27px/1 "Black Han Sans",sans-serif;white-space:nowrap}.has{margin:12px 0 0;padding-left:20px;font-size:15px}.warn{margin:0 0 16px;background:#1c1a17;color:#ffdf8a;font-weight:700;padding:10px 14px;border-radius:3px;font-size:15px}
label{display:flex;gap:10px;align-items:flex-start;margin:20px 0 14px;font-weight:700;font-size:16px;cursor:pointer}label input{width:22px;height:22px;margin:3px 0 0;accent-color:#b8301a;flex:none}button,.btn{display:block;width:100%;padding:17px;border:0;border-radius:4px;background:#b8301a;color:#fff8ea;font:900 19px/1.2 "Noto Sans KR",sans-serif;cursor:pointer;text-align:center;text-decoration:none}button:hover:enabled,.btn:hover{background:#9d2612}button:disabled{opacity:.42;cursor:default}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #b8301a;outline-offset:3px}#msg{min-height:1.7em;margin:12px 0 0;font-weight:700}#msg.bad{color:#b8301a}.s{font-size:15px;color:#3d382f}#pm,#ag{margin:0 -10px}.ok{font:400 46px/1.15 "Black Han Sans",sans-serif;margin:0 0 10px;color:#1e6b57}`;
const shell = (title, body, lang = 'ko', cls = '') => new Response(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="origin"><title>${esc(title)} | Street Heat</title><style>${CSS}</style></head><body><main class="${cls}">${body}</main></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY' } });
const CAT = { fit: ['옷', 'Outfit'], gun: ['총 무늬', 'Gun skin'], kfx: ['처치 효과', 'Takedown effect'], paint: ['차 색', 'Car paint'], tracer: ['총알 빛', 'Bullet light'], emote: ['이모트', 'Emote'], tag: ['이름표', 'Name tag'], frame: ['엽서 틀', 'Postcard frame'], chute: ['낙하산', 'Parachute'], flame: ['니트로 불꽃', 'Nitro flame'], pack: ['묶음', 'Pack'] };
const seller = (env, en) => { const v = k => esc(String(env[k] || '').trim()) || (en ? 'Not set yet' : '아직 정하지 않았어요'), row = (a, b, k) => `<tr><th>${en ? b : a}</th><td>${v(k)}</td></tr>`; return `<table>${row('상호와 대표자', 'Business name and owner', 'SELLER_NAME')}${row('이메일', 'Email', 'SELLER_EMAIL')}${row('전화번호', 'Phone', 'SELLER_PHONE')}${row('주소', 'Address', 'SELLER_ADDRESS')}${row('사업자등록번호', 'Business number (Korea)', 'SELLER_BIZNO')}${row('통신판매업 신고', 'Mail-order report', 'SELLER_MAILORDER')}${row('게임 이용등급', 'Game rating', 'GAME_RATING')}${row('등급분류번호', 'Rating number', 'GAME_RATING_NO')}</table>`; };

// ---------- 화면에서 함께 쓰는 코드: 지갑 번호는 이 기기에만 저장되고, 주소에는 붙이지 않는다 ----------
const COMMON = `const $=i=>document.getElementById(i),K='streetheat.wallet';
function wallet(){let w='';try{w=localStorage.getItem(K)||''}catch(e){}if(!/^[\\w-]{22,80}$/.test(w)){w='w_'+[...crypto.getRandomValues(new Uint8Array(24))].map(v=>v.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(K,w)}catch(e){return''}}return w}
async function post(p,b){try{const r=await fetch('/api/pay/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...b,wallet:wallet()})});return await r.json()}catch(e){return{ok:false,why:'busy'}}}
function tellGame(){try{localStorage.setItem('streetheat.paid',String(Date.now()))}catch(e){}try{new BroadcastChannel('streetheat').postMessage({t:'paid'})}catch(e){}}
function goBack(e){e.preventDefault();window.close();setTimeout(()=>{location.href=e.target.closest('a').href},250)}
for(const a of document.querySelectorAll('.back'))a.addEventListener('click',goBack);`;
const WHY = {
  ko: { off: '지금은 판매하지 않아요.', slow: '너무 자주 눌렀어요. 1분 뒤에 다시 해 주세요.', sku: '없는 상품이에요. 게임의 상점에서 다시 골라 주세요.', own: '이미 가지고 있는 물건이에요. 다시 사지 않아도 돼요.', max: '이번 달에 살 수 있는 금액({max})을 넘어요. 다음 달에 다시 와 주세요.', amount: '금액이 주문과 달라서 승인하지 않았어요. 돈은 나가지 않았어요.', order: '주문을 찾지 못했어요. 게임의 상점에서 다시 시작해 주세요.', busy: '결제 서비스가 답하지 않아요. 잠시 뒤에 이 화면을 새로 고쳐 주세요. 두 번 결제되지 않아요.', fail: '결제가 승인되지 않았어요. 돈은 나가지 않았어요.', wait: '입금을 기다리고 있어요. 입금하면 게임에서 바로 열려요.', wallet: '이 브라우저가 저장을 막아 두어서 산 물건을 담을 수 없어요. 비공개 창이 아닌 보통 창에서 열어 주세요.' },
  en: { off: 'Not on sale right now.', slow: 'Too many tries. Please wait a minute.', sku: 'No such item. Please pick it again in the shop.', own: 'You already have this. No need to buy it again.', max: 'This goes over the monthly limit ({max}). Please come back next month.', amount: 'The amount did not match the order, so we did not approve it. You were not charged.', order: 'We could not find the order. Please start again in the shop.', busy: 'The payment service is not answering. Please refresh this page in a moment. You will not be charged twice.', fail: 'The payment was not approved. You were not charged.', wait: 'Waiting for your transfer. The item opens in the game once it arrives.', wallet: 'This browser blocks storage, so we cannot keep what you buy. Please use a normal window, not a private one.' },
};

// ---------- 주문서 ----------
export function payPage(env, sku, lang){
  const en = lang === 'en', q = SKU.get(String(sku || '')), mode = payMode(env), home = en ? '/en/' : '/', nm = x => esc(en ? x.en : x.n), days = refundDays(env), T = (a, b) => en ? b : a;
  if (!q || mode === 'off') return shell(T('주문서', 'Order'), `<h1>${T('지금은 살 수 없어요', 'Not available')}</h1><p>${q ? WHY[en ? 'en' : 'ko'].off : WHY[en ? 'en' : 'ko'].sku}</p><a class="btn back" href="${home}">${T('게임으로 돌아가기', 'Back to the game')}</a><script>${COMMON}</script>`, en ? 'en' : 'ko', 'o');
  const cat = q.sku.split(':')[0], has = (q.has || []).map(k => SKU.get(k)), sum = has.reduce((s, x) => s + x.p, 0), price = won(q.p, en);
  const note = mode === 'demo' ? T('연습 결제예요. 결제 창 없이 바로 열리고, 돈은 나가지 않아요.', 'This is a practice purchase. It opens right away and no money is charged.') : mode === 'test' ? T('시험 결제예요. 결제 창은 진짜와 같지만 돈은 나가지 않아요.', 'This is a test payment. The payment window looks real, but no money is charged.') : '';
  return shell(T('주문서', 'Order'), `<h1>${T('주문서', 'Your order')}</h1>${note ? `<p class="warn">${note}</p>` : ''}
<div class="it"><img id="th" alt="" hidden><div><b>${nm(q)}</b><span>${CAT[cat][en ? 1 : 0]} · ${T('모습만 바뀌어요', 'looks only')}</span></div><strong>${price}</strong></div>
${has.length ? `<ul class="has">${has.map(x => `<li>${CAT[x.sku.split(':')[0]][en ? 1 : 0]}: ${nm(x)}</li>`).join('')}</ul><p class="s">${T(`따로 사면 모두 ${won(sum)}이에요.`, `Bought separately, these cost ${won(sum, true)}.`)}</p>` : ''}
<p id="dup" class="s" hidden></p><div id="pm"></div><div id="ag"></div>
<label><input type="checkbox" id="age"><span>${T('만 19세 이상이거나 보호자의 동의를 받았고, 아래 환불 안내를 읽었어요', 'I am 19 or older or have a guardian\'s consent, and I have read the refund notice below')}</span></label>
<button id="go" disabled>${T(`${price} 결제하기`, `Pay ${price}`)}</button><p id="msg" role="status"></p>
<h2>${T('받는 방법과 환불', 'Delivery and refunds')}</h2><p class="s">${T(`결제가 끝나면 게임에서 바로 열려요. 한 번 내면 끝이고 다달이 나가는 돈은 없어요. ${days}일 안에는 게임의 구매 보관함에서 이유를 묻지 않고 전액 환불할 수 있어요. 환불하면 물건은 닫혀요.`, `It opens in the game as soon as you pay. You pay once, with no monthly charges. Within ${days} days you can get a full refund from My purchases in the game, no questions asked. Refunded items close.`)} <a href="/terms${en ? '?lang=en' : ''}" target="_blank">${T('자세한 안내', 'Full terms')}</a></p>
<h2>${T('판매자 정보', 'Seller')}</h2>${seller(env, en)}<p><a class="back" href="${home}">${T('사지 않고 돌아가기', 'Go back without buying')}</a></p>
<script>${COMMON}
const SKU=${js(q.sku)},WHY=${js(WHY[en ? 'en' : 'ko'])},EN=${en};let order=null,W=null,agreed=true,busy=false;
const msg=(t,bad)=>{const m=$('msg');m.textContent=t||'';m.className=bad?'bad':''},why=r=>(WHY[r.why]||WHY.busy).replace('{max}',r.max?r.max.toLocaleString()+(EN?' KRW':'원'):'');
const ready=()=>{$('go').disabled=!(order&&$('age').checked&&agreed&&!busy)};$('age').addEventListener('change',ready);
try{const t=JSON.parse(localStorage.getItem('streetheat.thumb')||'null');if(t&&t.sku===SKU&&/^data:image\\//.test(t.u)){$('th').src=t.u;$('th').hidden=false}}catch(e){}
const load=u=>new Promise((a,b)=>{const s=document.createElement('script');s.src=u;s.onload=a;s.onerror=b;document.head.append(s)});
(async()=>{if(!wallet())return msg(WHY.wallet,true);const r=await post('order',{sku:SKU,lang:EN?'en':'ko'});if(!r.ok){if(r.why==='own')tellGame();return msg(why(r),true)}
if(r.dup){$('dup').hidden=false;$('dup').textContent=EN?r.dup+' of these you already have.':'이 가운데 '+r.dup+'가지는 이미 가지고 있어요.'}
if(r.mode!=='demo'){try{await load(${js('https://js.tosspayments.com/v2/standard')});W=TossPayments(r.clientKey).widgets({customerKey:r.customerKey});await W.setAmount({currency:'KRW',value:r.amount});const[,A]=await Promise.all([W.renderPaymentMethods({selector:'#pm',variantKey:'DEFAULT'}),W.renderAgreement({selector:'#ag',variantKey:'AGREEMENT'})]);if(A&&A.on)A.on('agreementStatusChange',s=>{agreed=!!s.agreedRequiredTerms;ready()})}catch(e){console.error(e);return msg(EN?'The payment window did not load. Please refresh the page.':'결제 창을 불러오지 못했어요. 새로 고쳐 주세요.',true)}}
order=r;ready()})();
$('go').addEventListener('click',async()=>{if(!order||busy)return;busy=true;ready();msg(EN?'Working on it':'처리하고 있어요');
if(order.mode==='demo'){const r=await post('demo',{orderId:order.orderId,amount:order.amount});if(r.ok){tellGame();location.replace('/pay/ok?demo=1'+(EN?'&lang=en':''));return}busy=false;ready();return msg(why(r),true)}
try{await W.requestPayment({orderId:order.orderId,orderName:order.name,successUrl:location.origin+'/pay/ok'+(EN?'?lang=en':''),failUrl:location.origin+'/pay/fail?sku='+encodeURIComponent(SKU)+(EN?'&lang=en':'')})}catch(e){busy=false;ready();msg(e&&e.code==='USER_CANCEL'?'':(e&&e.message)||WHY.fail,true)}});
</script>`, en ? 'en' : 'ko', 'o');
}

// ---------- 결제 결과: 승인은 서버가 금액을 견줘 본 뒤에 한다 ----------
export function payDone(ok, lang){
  const en = lang === 'en', T = (a, b) => en ? b : a, home = en ? '/en/' : '/';
  return shell(T('결제 결과', 'Payment'), `<div id="r" aria-live="polite"><h1>${ok ? T('결제를 확인하고 있어요', 'Checking your payment') : T('결제하지 않았어요', 'Not paid')}</h1><p id="t">${ok ? T('이 화면을 닫지 말아 주세요.', 'Please keep this page open.') : T('돈은 나가지 않았어요.', 'You were not charged.')}</p></div><p id="rc"></p><a class="btn back" id="bk" href="${home}">${T('게임으로 돌아가기', 'Back to the game')}</a><p id="rt" hidden><a id="rt2" href="${home}">${T('다시 결제하기', 'Try again')}</a></p>
<script>${COMMON}
const Q=new URLSearchParams(location.search),WHY=${js(WHY[en ? 'en' : 'ko'])},EN=${en};
const win=()=>{$('r').firstElementChild.className='ok';$('r').firstElementChild.textContent=EN?'It is yours':'열렸어요';$('t').textContent=EN?'Go back to the game and it is ready to use.':'게임으로 돌아가면 바로 쓸 수 있어요.';tellGame()};
(async()=>{${ok ? `if(Q.get('demo'))return win();const r=await post('confirm',{paymentKey:Q.get('paymentKey')||'',orderId:Q.get('orderId')||'',amount:Number(Q.get('amount'))});if(r.ok){win();if(/^https:\\/\\//.test(r.rc||'')){const a=document.createElement('a');a.href=r.rc;a.target='_blank';a.rel='noopener';a.textContent=EN?'Receipt':'영수증 보기';$('rc').append(a)}history.replaceState(null,'',location.pathname+'?demo=1'+(EN?'&lang=en':''));return}
$('r').firstElementChild.textContent=r.why==='wait'?(EN?'Almost there':'입금만 남았어요'):(EN?'Payment not completed':'결제를 마치지 못했어요');$('t').textContent=(WHY[r.why]||WHY.busy)+(r.why==='wait'&&r.bank?' '+r.bank:'')+(r.msg?' ('+r.msg+')':'')` : `const m=Q.get('message');if(m&&Q.get('code')!=='PAY_PROCESS_CANCELED')$('t').textContent=m.slice(0,200)+(EN?' You were not charged.':' 돈은 나가지 않았어요.');const s=Q.get('sku');if(s&&/^[a-z]+:[a-z]+$/.test(s)){$('rt').hidden=false;$('rt2').href='/pay?sku='+encodeURIComponent(s)+(EN?'&lang=en':'')}`}})();
</script>`, en ? 'en' : 'ko', 'o');
}

// ---------- 상점 안내 ----------
export function termsPage(env, lang){
  const en = lang === 'en', mode = payMode(env), days = refundDays(env), T = (a, b) => en ? b : a;
  const st = mode === 'off' ? T('<b>지금은 판매하지 않아요.</b> ', '<b>Nothing is on sale right now.</b> ') : mode === 'live' ? '' : T('<b>지금은 연습 판매라 실제 돈은 나가지 않아요.</b> ', '<b>This is a practice sale, so no real money is charged.</b> ');
  if (en) return shell('About the shop', `<p><a href="/en/">Back to Street Heat</a> · <a href="/terms">한국어</a></p><h1>About the shop</h1><p>${st}The game is free from start to end. Paid items only change how things look. They do not make you stronger or richer, and nothing is random.</p>
<h2>What you get</h2><p>Outfits, car paints, bullet lights, emotes, name tags, postcard frames, parachutes and nitro flames. Each item and price is shown in the shop and on the order page. Prices are in Korean won with tax included. You pay once, with no monthly charges.</p>
<h2>How you get it</h2><p>The item opens in the game as soon as the payment is approved. To use it on another device, open My purchases, copy your transfer code and enter it there. Keep the code private, because anyone who has it can use your items.</p>
<h2>Refunds</h2><p>Within ${days} days of paying you can get a full refund from My purchases in the game, no questions asked. After that, email us if an item does not open or differs from its description. Refunded items close.</p>
<h2>Under 19</h2><p>If you are under 19, please ask a parent or guardian first. You or they can cancel a purchase made without consent. There is a monthly spending limit for everyone.</p>
<h2>Privacy</h2><p>Toss Payments handles your card and phone details, and the game server never receives them. The server keeps the order number, item, amount, time and a fingerprint of the random number stored on your device. To improve the game we count four numbers per day, such as whether you moved in the first 30 seconds, as daily totals without names. Online boards and matches show the nickname you chose.</p>
<h2>Seller and game details</h2>${seller(env, true)}`, 'en');
  return shell('상점 안내', `<p><a href="/">Street Heat로 돌아가기</a> · <a href="/terms?lang=en">English</a></p><h1>상점 안내</h1><p>${st}게임은 처음부터 끝까지 무료예요. 파는 물건은 모습만 바꿔요. 사도 더 강해지거나 돈을 더 벌지 않고, 확률로 나오는 물건은 없어요.</p>
<h2>무엇을 받나요</h2><p>옷, 차 색, 총알 빛, 이모트, 이름표, 엽서 틀, 낙하산, 니트로 불꽃이에요. 물건과 값은 상점과 주문서에 적혀 있어요. 값은 부가세를 포함한 원화예요. 한 번 내면 끝이고 다달이 나가는 돈은 없어요.</p>
<h2>어떻게 받나요</h2><p>결제가 승인되면 게임에서 바로 열려요. 다른 기기에서도 쓰려면 구매 보관함의 옮기기 번호를 그 기기에 넣으세요. 번호를 아는 사람은 같은 물건을 쓸 수 있으니 다른 사람에게 알려 주지 마세요.</p>
<h2>환불</h2><p>결제한 날부터 ${days}일 안에는 게임의 구매 보관함에서 이유를 묻지 않고 전액 환불할 수 있어요. ${days}일이 지났어도 물건이 안 열리거나 안내와 다르면 이메일로 알려 주세요. 환불하면 물건은 닫혀요.</p>
<h2>미성년자</h2><p>만 19세 미만이면 보호자의 동의를 받고 사 주세요. 동의 없이 산 경우 본인이나 보호자가 취소할 수 있어요. 한 달에 살 수 있는 금액에는 누구에게나 한도가 있어요.</p>
<h2>개인정보</h2><p>카드와 휴대폰 정보는 토스페이먼츠가 받아 처리하고, 게임 서버에는 들어오지 않아요. 서버에는 주문 번호, 물건, 금액, 시각과 이 기기에 저장된 임의의 번호를 되돌릴 수 없게 바꾼 지문만 남아요. 게임을 더 재미있게 고치려고 처음 30초 안에 움직였는지 같은 숫자 네 개를 날짜별 합계로만 모아요. 온라인 기록판과 대전에는 직접 정한 닉네임이 보여요.</p>
<h2>판매자와 게임물 정보</h2>${seller(env, false)}`);
}
export function statsPage(M){
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-', days = Object.keys(M).sort().reverse().slice(0, 30);
  return shell('재미 지표', `<h1>재미 지표</h1><p>이름 없이 합계만 모은 숫자예요. 방문 한 번이 한 줄에 더해져요.</p><table class="n"><tr><th>날짜</th><th>방문</th><th>30초 안에 행동</th><th>한 번이라도 출국</th><th>5초 안에 다시 시작</th></tr>${days.map(d => { const m = M[d]; return `<tr><th>${esc(d)}</th><td>${m.n}</td><td>${pct(m.act, m.n)}</td><td>${pct(m.left, m.n)}</td><td>${pct(m.back, m.down)}</td></tr>`; }).join('') || '<tr><td colspan="5">아직 모인 숫자가 없어요.</td></tr>'}</table>`);
}
