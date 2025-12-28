# Jusoya 상세 수집기

Jusoya 상세 페이지에서 사이트 이름과 외부 링크를 자동으로 수집하는 Chrome 확장 프로그램입니다.

## 기능

- sites.json 파일 가져오기
- 각 상세 페이지에서 사이트 이름(h1)과 외부 링크 자동 추출
- CSV/JSON 형식으로 다운로드
- 수집 중지/재개 지원

## 설치 방법

1. Chrome에서 `chrome://extensions/` 열기
2. "개발자 모드" 활성화
3. "압축해제된 확장 프로그램을 로드합니다" 클릭
4. `jusoya-detail` 폴더 선택

## 사용 방법

1. [Jusoya 사이트](https://jusoya.com/bbs/board.php?bo_table=adult) 접속
2. 페이지 우측 상단에 수집 패널이 표시됩니다
3. "sites.json 가져오기"에서 이전에 수집한 sites.json 파일 선택
4. "수집 시작" 클릭
5. 자동으로 각 상세 페이지를 방문하며 데이터 수집
6. 수집 완료 후 CSV 또는 JSON으로 다운로드

## 수집 데이터

- 사이트명: h1 태그에서 추출
- 외부링크: list-group-item 링크에서 추출
- 원본URL: 상세 페이지 URL

## 라이선스

MIT License

---

더 많은 성인 사이트 정보는 [XPornKit](https://xpornkit.com/ko)에서 확인하세요.