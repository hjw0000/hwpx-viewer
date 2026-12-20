# HWPX 모바일 뷰어 PWA v5 배포 가이드

## 1. v5 주요 보완 내역 (여백 정밀 보정 + 파일 필터·수정일순 정렬)

### 여백(`pagePr`·`margin`·`paraPr`·`tbl`) 정밀 보정
- **페이지 본문 영역을 쪽별로 정확히 계산** (`computePageGeom`):
  - 본문 위 = `top + header` (한글 도움말·OWPML 기준: 머리말/꼬리말 여백은 내용 유무와 무관하게 항상 공간을 차지)
  - 본문 아래 = `pageH - (bottom + footer)`
  - 본문 좌 = `left + gutter` (제본 `gutterType`: `LEFT_ONLY`=왼쪽, `LEFT_RIGHT`(맞쪽)=홀수 왼쪽·짝수 오른쪽, `TOP_BOTTOM`(위로)=위쪽)
  - `landscape="NARROWLY"`(가로)이면 용지 `width/height`를 교환 (`WIDELY`=세로)
  - 여백 합이 용지보다 큰 비정상 값은 용지의 5% 여백으로 폴백
- **양쪽 정렬(양쪽/배분) 오른쪽 여백 보정**: 대체 글꼴(Noto 계열)이 원본 글꼴보다 좁아 양쪽 끝이 오른쪽 여백에 닿지 못하던 문제 수정 (v4는 줄 폭이 93% 이상일 때만 양쪽 정렬 → 72% 이상으로 완화해 한글 본문 줄이 본문 오른쪽 경계 `horzsize`에 정확히 닿음)
- **표(`tbl`) 행 높이**: 선언된 `cellSz.height` 합이 표 높이(`sz.height`)와 크게 다른데 내용 높이 합이 표 높이와 일치하는 경우(그림·인포그래픽을 품은 자동 높이 행) 내용 높이 기준으로 행 높이를 보정. `rowSpan` 셀 높이는 실제 행 높이 합을 사용.
- **표 셀 안 부동 개체 기준 영역**: 셀 안 글상자/표의 기준 폭(`textW`), 쪽 기준(`PAGE`) 정렬을 셀/쪽 영역에 맞게 계산.
- **렌더러 분리**: `renderAbsoluteSection`(한글 페이지 누적 `vertpos`)과 `renderRelativeSection`(문단 시작 기준 `vertpos`) 둘 다 `computePageGeom`의 쪽별 본문 영역을 사용. 상대 좌표 문서에서는 문단 `prev/next` 간격(둘 중 큰 값)을 반영.
- **쪽번호·머리말/꼬리말 컨트롤 보정**:
  - 표 셀·글상자 안에 들어 있는 `pageNum`/`pageHiding`/`newNum`/`header`/`footer` 컨트롤까지 수집 (`collectCtrlEls`)
  - 컨트롤을 쪽 나눔 이후의 실제 쪽에 적용
  - 섹션에 쪽번호 설정이 없으면 이전 섹션의 쪽번호/머리말/꼬리말 설정을 상속 (예: doc1 11쪽, doc2 9~16쪽 쪽번호 누락 수정)
  - `pageHiding`의 `hideHeader`/`hideFooter` 반영, `header/footer`의 `applyPageType`(ODD/EVEN/BOTH) 반영

### 파일 업로드 필터링 및 수정한 날짜 순 정렬
- `<input type="file" accept=".hwpx,.hwp" multiple>`: 파일 선택 창에서 `.hwpx`·`.hwp`만 조회, 여러 파일 선택 지원
- 드래그앤드롭도 `.hwpx`/`.hwp` 확장자만 허용 (아니면 안내 토스트 후 제외)
- 여러 파일을 고르면 **수정한 날짜 최신순(내림차순)** 목록을 띄우고 각 항목에 `수정 YYYY. MM. DD HH:mm · 크기`를 표시
- **최근 연 파일** 목록(IndexedDB `hwpx-viewer-recent-v5`, 최대 8건, 원본 Blob 포함)을 랜딩 화면에 표시하고 `file.lastModified` 기준 최신순 정렬 + 수정일시 표시, 눌러서 다시 열기/삭제 가능
- 문서 정보(`docInfo`)에도 파일 수정일시 표시
- 안내: **OS 기본 파일 탐색기 창 자체의 정렬 순서는 웹 페이지가 바꿀 수 없습니다.** (파일 선택 후 목록·최근 연 파일 목록에서 수정한 날짜 최신순으로 정렬)

### PWA
- `sw.js` 캐시 버전 `hwpx-viewer-pwa-v5`로 갱신 (단일 HTML + JSZip CDN 구조 유지, 외부 서버 전송 없음)

## 2. GitHub Pages 업데이트 방법
- 기존 `hjw0000/hwpx-viewer` 저장소에 압축을 푼 5개 파일(`index.html`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`)을 그대로 덮어쓰기 커밋하시면 됩니다.
