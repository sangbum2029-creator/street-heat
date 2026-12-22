# Street Heat

일본이나 미국으로 떠나기 전, **그 나라 말로 물으면 AI가 무엇을 추천하는지** 3D 거리를 걸으며 맞혀 보는 브라우저 게임이에요. 설치 없이 PC와 휴대폰에서 바로 열려요.

- 플레이: https://sangbum2029-creator.github.io/street-heat/
- 순위 출처: [GenRank.com](https://www.genrank.com)

![Street Heat](static/og.png)

## 누가 언제 쓰나요

여행 가방을 싸는 전날 밤, "현지에서는 뭘로 결제하고 어디서 먹지?"가 궁금한 사람이 써요. 한국어로 물으면 AI는 한국에서 익숙한 이름을 답해요. 같은 걸 일본어나 영어로 물으면 다른 이름이 나와요. 이 게임은 그 차이를 가게 여덟 곳을 돌며 알려 주고, 마음에 든 이름을 여행 메모로 가져가게 해 줘요.

## 써 보는 순서

1. 첫 화면에서 **일본**이나 **미국**을 눌러요. 그 나라의 추천 거리에 바로 도착해요.
2. W A S D로 걸어 가게 앞에서 F를 눌러요. 휴대폰은 왼쪽 엄지로 걷고 빨간 버튼을 눌러요.
3. "일본어로 물으면 AI가 1위로 꼽는 이름은?"에 답해요. 맞히면 상금을 받아요.
4. 실제 순위, AI마다 답 몇 개에 나왔는지, 한국 순위에도 있는 이름인지가 나와요. 이름을 누르면 GenRank.com 원본이 열려요.
5. 마음에 든 이름은 **담기**로 메모에 모아요. 여덟 곳을 다 보면 한국에서 못 듣던 이름을 정리해 주고, 메모는 글로 복사하거나 공유할 수 있어요.

걷지 않고 읽기만 하려면 [모든 비교](https://sangbum2029-creator.github.io/street-heat/rec/)를 열어요. 카테고리마다 주소가 따로 있어요.

## 거리 밖에서도 순위를 만나요

자유 모드에서는 도시 곳곳에 같은 순위가 걸려 있어요. 어디서 보든 출처와 측정한 주가 함께 나와요.

- 버스 정류장 포스터: 그 나라의 1위부터 3위까지예요. 앞에서 F를 누르면 5위까지와 GenRank.com 원본이 나와요. 추천 거리 문제의 힌트가 돼요.
- 옥상 광고판, 식당 벽, 공항 항공권: 그 나라에서 AI가 1위로 꼽는 이름이 나와요.
- 휴대폰의 순위 소식: 지난 측정과 견줘 오르내린 이름을 모아 봐요. 새 측정이 끝나면 내용이 바뀌어요.

7개 대륙 16개 나라를 비행기로 다니고, 은행이나 식당 같은 건물에 들어가고, 열 장짜리 스토리 모드도 할 수 있어요. 처음 온 사람에게는 '첫걸음' 다섯 가지가 할 일을 알려 줘요.

## 쓴 GenRank.com API 경로

| 경로 | 어디에 쓰나 |
| --- | --- |
| `GET /runs` | 새 측정이 끝났는지 매일 확인해요. 끝난 나라만 다시 받아요. |
| `GET /categories` | 한국, 일본, 북미에 모두 순위가 있는 카테고리 여덟 곳을 골라 가게로 만들어요. |
| `GET /categories/{key}/rankings` | 가게마다 나오는 문제와 순위, 지난 측정과 견준 변화예요. |
| `GET /categories/{key}/matrix` | "답 96개 중 76개에 나옴" 같은 근거와 AI별 횟수예요. |
| `GET /categories/{key}/questions` | AI에게 실제로 물은 말을 보여 줘요. |
| `GET /entities/{id}` | 별칭과 웹사이트예요. 나라끼리 같은 브랜드를 맞추고 일본어 이름을 읽는 법을 적어요. |

GenRank.com의 브랜드 번호는 나라마다 따로예요. 그래서 "일본 3위가 한국에서는 몇 위인지"는 API가 바로 알려 주지 않아요. 이 게임은 이름, 별칭, 웹사이트 주소로 같은 브랜드를 맞춰서 그 답을 만들어요. 맞추지 못한 이름은 '한국 8위 안에 없음'으로 나와요. 장소 카테고리는 나라마다 다른 곳을 재는 순위라서 견주지 않아요.

## 순위가 화면에 오기까지

```
GitHub Actions (매일 오전 6시 17분)
  └ tools/fetch_genrank.py   새 측정이 있으면 API에서 받아 data 브랜치에 저장
  └ build.py                 게임과 카테고리별 페이지를 만들어 GitHub Pages에 올림
브라우저
  └ data/genrank.json        같은 주소에서 저장된 순위를 읽음 (API를 직접 부르지 않음)
```

- API 키는 GitHub 저장소의 비밀 값 `GENRANK_API_KEY`에만 있어요. 저장소, 화면, 기록 어디에도 나오지 않아요.
- 응답이 늦거나 API가 멈추면 지난 순위를 그대로 보여 주고, 화면에 그 사실을 알려요. 순위가 없거나 불러오지 못하면 안내와 '다시 불러오기'가 나와요.
- 분당 한도는 응답 헤더를 보고 맞춰요. 429와 503은 서버가 알려 준 시간만큼 기다렸다 다시 불러요.

## 내 컴퓨터에서 실행하기

Python 3.9 이상만 있으면 돼요.

```bash
git clone https://github.com/sangbum2029-creator/street-heat.git
cd street-heat
python3 tests/mock_genrank.py data/genrank.json   # 키가 없을 때: 지어낸 예시 데이터 만들기
python3 build.py
python3 -m http.server -d site 8000               # http://localhost:8000
```

API 키가 있으면 두 번째 줄 대신 실제 순위를 받아요.

```bash
GENRANK_API_KEY=grk_... python3 tools/fetch_genrank.py
```

시험은 `python3 -m unittest discover -s tests`로 돌려요. API와 같은 형식의 연습 서버로 한도 초과, 서버 오류, 새 측정 갱신을 확인해요.

온라인 멀티플레이까지 돌려 보려면 Node.js가 필요해요. `python3 build.py`를 먼저 실행하고 `server` 폴더에서 `npm install`, `npx wrangler dev`를 차례로 실행한 뒤 http://localhost:8787 을 창 두 개에서 열어요. GitHub Pages 주소에서는 온라인 기능이 꺼져요.

## 폴더

```
src/       게임 코드. 번호 순서대로 이어 붙여요
           44_rec_street.js 추천 거리, 46_rank_city.js 도시 속 순위, 45_rooms.js 실내, 48_fields.js 들판
tools/     GenRank API에서 순위를 받는 도구, 미리보기 그림용 글꼴
tests/     연습 서버와 시험
static/    아이콘, 화면 글꼴, 미리보기 그림
server/    온라인 멀티플레이 서버 (Cloudflare Workers, Durable Objects)
build.py   site/ 폴더에 웹사이트를 만들어요
```

## AI 도구와 외부 자료

- Anthropic의 Claude로 기획, 코드 작성, 시험을 했어요.
- 순위 데이터: [GenRank.com](https://www.genrank.com) API v2. 이 게임은 GenRank.com이나 순위에 나오는 브랜드와 제휴하지 않았어요. 브랜드 이름은 데이터를 설명하려고 글자로만 쓰고 로고는 쓰지 않아요.
- [three.js](https://threejs.org) r160 (MIT), 글꼴 Black Han Sans와 Noto Sans KR (SIL Open Font License).
- 3D 모델, 그림, 소리는 모두 코드로 만들었어요.
