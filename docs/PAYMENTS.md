# 서포터 묶음 팔기

결제 화면, 이용권 확인 서버, 안내 페이지까지 만들어 뒀고 **지금은 꺼져 있어요.** 아래 순서를 마치고 `PAY_ON`을 `1`로 바꾸면 켜져요. 필요한 값이 하나라도 비어 있으면 켜지지 않아요.

## 무엇을 얼마에 파나

- 서포터 묶음 하나예요. 옷 네 벌, 차 색 세 가지, 엽서 틀 두 가지, 낙하산 하나, 니트로 불꽃 하나를 한 번에 열어요.
- 제안하는 값은 한 번에 $4.99예요. 다달이 나가는 돈은 없어요.
- 모습만 바뀌어요. 능력치, 게임 속 돈, 확률로 나오는 물건은 팔지 않아요.

## 돈이 들어오는 길

```
게임의 꾸미기 가게 → Polar 결제 화면 → 구매자가 이용권 번호를 받음
→ 게임에 번호를 넣음 → 우리 서버가 Polar에 맞는 번호인지 물어봄 → 물건이 열림
Polar가 수수료를 떼고 판매자 계좌로 보내 줌
```

카드 번호는 Polar만 다뤄요. 게임과 서버에는 결제 비밀 키도, 카드 번호도, 구매자 이메일도 들어오지 않아요. 서버에는 번호의 짧은 지문과 연 기기 수만 남아요. 번호 하나로 새 기기는 1년에 열 대까지 열 수 있어요.

### 하나 팔면 얼마가 남나

| 항목 | $4.99 기준 |
| --- | --- |
| 기본 수수료 5% + 50센트 | 약 $0.75 |
| 미국 밖 카드 추가 1.5% | 약 $0.07 |
| 남는 돈 | 약 $4.17 |

여기에 정산할 때 월 $2와 0.25% + $0.25가 더 들어요. 결제 분쟁이 생기면 건마다 $15예요. 수수료는 바뀔 수 있으니 가입할 때 Polar 화면에서 다시 확인하세요. 참고: [수수료 정리 1](https://checkoutpage.com/blog/polar-sh-pricing), [수수료 정리 2](https://flaviocopes.com/payment-providers/polar/)

## 1. 먼저 할 등록

본인만 할 수 있는 일이에요. 아래는 찾아본 내용을 정리한 것이고 법률 자문이 아니에요. 신고하기 전에 세무서, 구청, 게임콘텐츠등급분류위원회에 꼭 확인하세요.

1. **사업자등록.** 돈을 받고 계속 팔려면 필요해요.
2. **게임제작업 등록.** 사업자등록과 따로 시·군·구청에 해요. [안내](https://toss.im/apps-in-toss/blog/game-developer-registration-guide)
3. **게임물 등급분류.** 개인이 돈을 벌지 않는 게임은 면제되지만, 팔기 시작하면 면제가 사라져요. [생활법령 안내](https://www.easylaw.go.kr/CSA/template/hwp/csm/2858/1-1-1-1/parsed/content.view.html), [문체부 설명](https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pSeq=17434)
   - 2026년 11월부터 전체이용가에서 15세이용가까지는 간소화된 심사를 받을 수 있고, 개인도 신청할 수 있어요. [기사 1](https://news.bizwatch.co.kr/article/mobile/2026/11/03/0019), [기사 2](https://www.etnews.com/20261109000272)
   - 이 게임은 총격과 은행털이가 나와요. 몇 세로 나올지는 심사해 봐야 알아요. 청소년이용불가로 나오면 간소화된 심사를 쓸 수 없고 비용과 시간이 더 들어요.
4. **통신판매업 신고.** 간이과세자이거나 한 해 판매가 50건이 안 되면 면제될 수 있어요. [안내](https://imweb.me/faq/5954)

판 돈은 소득으로 신고해야 해요. 세무서나 세무사에게 물어보세요.

## 2. Polar에서 상품 만들기

연습용(sandbox)에서 먼저 해 보고, 실제 계정에서 똑같이 한 번 더 해요.

1. Polar에 가입하고 조직을 만들어요. 한국은 정산 받을 수 있는 나라에 들어 있어요. 개인은 정산 계좌 확인을 통과해야 해요. [나라 목록](https://polar.sh/docs/merchant-of-record/supported-countries.md)
2. Polar에 "브라우저 게임의 꾸미기 묶음을 팔아도 되는지" 먼저 물어보세요. 게임은 허용 목록에 있지만 게임 속 물건은 따로 적혀 있지 않아요. 후원금과 확률형 물건은 금지예요. [이용 규칙](https://polar.sh/docs/merchant-of-record/acceptable-use.md)
3. **Catalog → Benefits → Create Benefit**에서 **License Keys**를 만들어요. Expires, Limit Activations, Limit Usage는 켜지 않아요. 기기 수는 우리 서버가 세요. [안내](https://polar.sh/docs/features/benefits/license-keys.md)
4. 한 번만 내는 상품을 $4.99로 만들고 방금 만든 License Keys를 붙여요.
5. **Checkout Link**를 만들어 주소를 복사해요. 결제가 끝나면 돌아올 주소는 `https://내주소/?paid=1`로 적어요. [안내](https://polar.sh/docs/features/checkout/links.md)
6. 조직 설정에서 **Organization ID**를 복사해요.

## 3. Cloudflare에 올리기

휴대폰 브라우저에서도 할 수 있어요. 컴퓨터에 설치할 것은 없어요. 이 폴더의 최신 코드가 GitHub 저장소에 올라간 뒤에 해요.

1. Cloudflare에 가입하고 **Workers & Pages → Create application → GitHub**에서 `street-heat` 저장소를 골라요. [안내](https://developers.cloudflare.com/workers/ci-cd/builds/)
2. 설정을 이렇게 적어요.

   | 칸 | 값 |
   | --- | --- |
   | Root directory | `server` |
   | Build command | `cd .. && python3 build.py --game https://내주소/` |
   | Deploy command | `npx wrangler deploy` |

3. 올린 뒤 그 Worker의 **Settings → Variables and Secrets**에 아래 값을 넣어요. 공개 저장소에는 적지 마세요.

| 이름 | 무엇을 넣나 | 연습할 때 | 실제로 팔 때 |
| --- | --- | --- | --- |
| `PAY_ON` | 판매 켜기 `1`, 끄기 `0` | 필요 | 필요 |
| `POLAR_ENV` | `sandbox` 또는 `production` | `sandbox` | `production` |
| `POLAR_ORG` | Organization ID | 필요 | 필요 |
| `PAY_LINK` | Checkout Link 주소 | 필요 | 필요 |
| `PAY_PRICE` | 화면에 보일 값. 예: `$4.99` | 필요 | 필요 |
| `POLAR_BENEFIT` | License Keys의 Benefit ID. 다른 상품도 팔 때만 | | |
| `SELLER_NAME` | 상호와 대표자 이름 | | 필요 |
| `SELLER_EMAIL` | 문의받을 이메일 | | 필요 |
| `SELLER_PHONE` | 전화번호 | | 필요 |
| `SELLER_ADDRESS` | 사업장 주소 | | 필요 |
| `SELLER_BIZNO` | 사업자등록번호 | | 필요 |
| `SELLER_MAILORDER` | 통신판매업 신고 번호 또는 면제 사유 | | 권장 |
| `GAME_RATING` | 이용등급. 예: 15세이용가 | | 필요 |
| `GAME_RATING_NO` | 등급분류번호 | | 필요 |

판매자 이름, 전화번호, 주소는 `/terms`에 그대로 공개돼요. 집 주소와 개인 번호를 보이기 싫으면 사업자등록 전에 비상주 사무실이나 업무용 번호를 알아보세요.

## 4. 켜기 전에 확인하기

- [ ] `https://내주소/api/pay/config`를 열어 `missing`이 비어 있는지 봐요.
- [ ] 연습용으로 결제하고, 받은 번호를 게임에 넣어 물건이 열리는지 봐요.
- [ ] Polar에서 환불하면서 **Revoke Benefits**를 골라요. 게임에서 '이 기기에서 이용권 빼기'를 누르고 번호를 다시 넣었을 때 막히면 맞아요. 그대로 둔 기기는 하루 안에 닫혀요.
- [ ] `/terms`와 `/terms?lang=en`에 판매자 정보와 등급이 맞게 나오는지 봐요.
- [ ] 휴대폰과 컴퓨터에서 한 번씩 해 봐요.

모두 끝나면 `POLAR_ENV`를 `production`으로, Polar 값을 실제 계정 것으로 바꿔요. 급하게 멈출 때는 `PAY_ON`을 `0`으로 바꾸면 돼요. 이미 산 사람의 물건은 그대로 열려 있어요.

## 5. 판 뒤에 할 일

- **환불.** 안내 페이지에 7일 안에는 이유를 묻지 않고 돌려준다고 적어 뒀어요. 기간을 바꾸려면 `server/src/pages.js`와 `src/60_shop.js`를 함께 고쳐요. 환불할 때 [Revoke Benefits](https://polar.sh/docs/features/refunds)를 골라야 번호가 멈추고, 결제 수수료는 돌아오지 않아요.
- **번호를 여러 기기에서 쓴 사람.** 새 기기 열 대가 넘으면 막혀요. 구매자가 Polar의 고객 화면에서 번호를 새로 바꾸면 다시 열 수 있어요.
- **재미 지표.** `/stats`에서 30초 안에 움직인 비율, 출국해 본 비율, 쓰러진 뒤 5초 안에 다시 시작한 비율을 봐요. 이 숫자가 낮으면 파는 것보다 게임을 먼저 고치는 편이 나아요.

## 공모전 주소에서는 팔지 않아요

GitHub Pages는 온라인 상거래용으로 쓸 수 없어요. 그래서 공모전에 내는 주소에서는 묶음이 '준비 중'으로만 보여요. 팔 때는 위의 Cloudflare 주소를 써요. [GitHub 규칙](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

순위 데이터는 출처를 밝히면 유료 서비스에도 쓸 수 있어요. 게임 속 판매를 콕 집어 적어 두지는 않았으니 팔기 전에 hello@genrank.com에 한 번 물어보세요. [이용약관](https://www.genrank.com/terms)
