// 판매 안내(약관, 환불, 개인정보)와 재미 지표 페이지
import { selling, live } from './pay.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shell = (title, body, lang = 'ko') => new Response(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | Street Heat</title>
<style>@font-face{font-family:"Black Han Sans";font-display:swap;src:url(/fonts/BlackHanSans.woff2) format("woff2")}body{margin:0;background:#f5eedd;color:#1c1a17;font:17px/1.7 "Noto Sans KR",system-ui,sans-serif;word-break:keep-all}main{max-width:760px;margin:0 auto;padding:36px 22px 60px}h1{font:400 42px/1.15 "Black Han Sans",sans-serif;margin:0 0 18px}h2{font:400 24px/1.3 "Black Han Sans",sans-serif;margin:34px 0 8px;padding-top:14px;border-top:2px solid}a{color:#b8301a}table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid #cdbf9f;padding:9px 6px;text-align:left;vertical-align:top}th{width:11em;font-weight:700}.n td{text-align:right}.n th{width:auto}</style></head><body><main>${body}</main></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

export function termsPage(env, lang){
  if (lang === 'en') return termsEn(env);
  const v = k => esc(String(env[k] || '').trim()) || '아직 정하지 않았어요', row = (n, k) => `<tr><th>${n}</th><td>${v(k)}</td></tr>`;
  return shell('서포터 묶음 안내', `<p><a href="/">Street Heat로 돌아가기</a> · <a href="/terms?lang=en">English</a></p><h1>서포터 묶음 안내</h1><p>${!selling(env) ? '<b>지금은 판매하지 않아요.</b> ' : live(env) ? '' : '<b>지금은 시험 판매라 실제 돈은 나가지 않아요.</b> '}서포터 묶음은 게임 속 모습만 바꾸는 꾸미기 물건이에요. 사도 더 강해지거나 돈을 더 벌지 않아요. 확률로 나오는 물건은 없어요.</p>
<h2>무엇을 받나요</h2><p>옷 네 벌, 차 색 세 가지, 엽서 틀 두 가지, 낙하산 무늬와 니트로 불꽃 한 가지씩을 한 번에 받아요. 한 번 내면 끝이고 다달이 나가는 돈은 없어요. 값: ${v('PAY_PRICE')}</p>
<h2>어떻게 받나요</h2><p>결제가 끝나면 결제 서비스 Polar의 화면과 이메일에서 이용권 번호를 볼 수 있어요. 게임의 꾸미기 가게에 번호를 넣으면 바로 열려요. 다른 기기에서도 같은 번호를 넣으면 돼요.</p>
<h2>환불</h2><p>결제한 날부터 7일 안에 이메일로 알려 주시면 이유를 묻지 않고 모두 돌려드려요. 7일이 지났어도 물건이 안 열리거나 안내와 다르면 돌려드려요. 환불하면 이용권 번호는 더 쓸 수 없어요.</p>
<h2>미성년자</h2><p>만 19세 미만이면 보호자의 허락을 받고 사 주세요. 허락 없이 산 경우 본인이나 보호자가 취소할 수 있어요.</p>
<h2>개인정보</h2><p>카드 정보와 이메일은 Polar가 받아 처리하고, 게임 서버에는 저장하지 않아요. 게임 서버는 이용권 번호가 맞는지 Polar에 물어보고 결과만 이 기기로 돌려줘요. 게임을 더 재미있게 고치려고 처음 30초 안에 움직였는지 같은 숫자 네 개를 날짜별 합계로만 모아요. 이름과 주소는 함께 보내지 않아요. 온라인 기록판에는 직접 정한 닉네임과 금액이 올라가요.</p>
<h2>판매자와 게임물 정보</h2><table>${row('상호와 대표자', 'SELLER_NAME')}${row('이메일', 'SELLER_EMAIL')}${row('전화번호', 'SELLER_PHONE')}${row('주소', 'SELLER_ADDRESS')}${row('사업자등록번호', 'SELLER_BIZNO')}${row('통신판매업 신고', 'SELLER_MAILORDER')}${row('게임 이용등급', 'GAME_RATING')}${row('등급분류번호', 'GAME_RATING_NO')}</table>`);
}
function termsEn(env){
  const v = k => esc(String(env[k] || '').trim()) || 'Not decided yet', row = (n, k) => `<tr><th>${n}</th><td>${v(k)}</td></tr>`;
  return shell('About the supporter pack', `<p><a href="/en/">Back to Street Heat</a> · <a href="/terms">한국어</a></p><h1>About the supporter pack</h1><p>${!selling(env) ? '<b>It is not on sale right now.</b> ' : live(env) ? '' : '<b>This is a test sale, so no real money is charged.</b> '}The supporter pack only changes how things look in the game. It does not make you stronger or richer, and nothing in it is random.</p>
<h2>What you get</h2><p>Four outfits, three car paints, two card frames, one parachute and one nitro flame, all at once. You pay one time and there are no monthly charges. Price: ${v('PAY_PRICE')}</p>
<h2>How you get it</h2><p>After you pay, our payment service Polar shows your license number on the page and sends it by email. Enter it in the style shop in the game and the pack opens at once. The same number works on your other devices.</p>
<h2>Refunds</h2><p>Email us within 7 days of paying and you get everything back, no questions asked. After 7 days we still refund you if the pack does not open or differs from this page. A refunded number stops working.</p>
<h2>Under 19</h2><p>If you are under 19, please ask a parent or guardian first. You or they can cancel a purchase made without permission.</p>
<h2>Privacy</h2><p>Polar handles your card details and email, and the game server does not store them. The server asks Polar whether a license number is valid and sends only the answer back to your device. To improve the game we count four numbers per day, such as whether you moved in the first 30 seconds, as daily totals without names or addresses. The online board shows the nickname you chose and an amount.</p>
<h2>Seller and game details</h2><table>${row('Business name and owner', 'SELLER_NAME')}${row('Email', 'SELLER_EMAIL')}${row('Phone', 'SELLER_PHONE')}${row('Address', 'SELLER_ADDRESS')}${row('Business number (Korea)', 'SELLER_BIZNO')}${row('Mail-order report', 'SELLER_MAILORDER')}${row('Game rating', 'GAME_RATING')}${row('Rating number', 'GAME_RATING_NO')}</table>`, 'en');
}
export function statsPage(M){
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-', days = Object.keys(M).sort().reverse().slice(0, 30);
  return shell('재미 지표', `<h1>재미 지표</h1><p>이름 없이 합계만 모은 숫자예요. 방문 한 번이 한 줄에 더해져요.</p><table class="n"><tr><th>날짜</th><th>방문</th><th>30초 안에 행동</th><th>한 번이라도 출국</th><th>5초 안에 다시 시작</th></tr>${days.map(d => { const m = M[d]; return `<tr><th>${esc(d)}</th><td>${m.n}</td><td>${pct(m.act, m.n)}</td><td>${pct(m.left, m.n)}</td><td>${pct(m.back, m.down)}</td></tr>`; }).join('') || '<tr><td colspan="5">아직 모인 숫자가 없어요.</td></tr>'}</table>`);
}
