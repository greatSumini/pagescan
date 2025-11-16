# PageScan

웹페이지에서 디자인 요소(HTML/CSS)를 추출하고, LLM 분석에 적합한 XML 형식으로 변환하는 CLI 도구입니다.

## 기능

- Puppeteer를 사용한 웹페이지 추출
- 불필요한 요소 제거 및 최적화
- CSS 토큰 자동 분류 (color, spacing, typography)
- XML 형식으로 구조화된 출력

## 설치

```bash
pnpm install
```

## 빌드

```bash
pnpm build
```

## 사용법

```bash
pagescan <URL>
```

또는 개발 모드:
```bash
pnpm dev <URL>
```

예시:
```bash
pagescan https://example.com
pnpm dev https://example.com
```

### 실행 프로세스

1. 명령어 실행 후 브라우저가 자동으로 열립니다
2. 브라우저에서 추출하고 싶은 상태로 페이지를 조작합니다
3. 준비가 되면 터미널에서 Enter 키를 누릅니다
4. 자동으로 HTML/CSS가 추출되고 최적화됩니다
5. `output/` 디렉토리에 XML 파일이 생성됩니다

## 출력

`output/` 디렉토리에 타임스탬프를 파일명으로 하는 XML 파일이 생성됩니다.

### XML 구조

```xml
<?xml version="1.0" encoding="UTF-8"?>
<design-extraction>
  <metadata>
    <url>https://example.com</url>
    <timestamp>2025-01-01T00:00:00.000Z</timestamp>
  </metadata>

  <styles>
    <design-tokens>
      <colors>
        <token name="--primary-color" value="#3498db" />
      </colors>
      <spacing>
        <token name="--spacing-md" value="16px" />
      </spacing>
      <typography>
        <token name="--font-base" value="Arial" />
      </typography>
    </design-tokens>

    <global-styles><![CDATA[
      /* CSS 내용 */
    ]]></global-styles>
  </styles>

  <structure>
    <html-content><![CDATA[
      <!-- HTML 내용 -->
    ]]></html-content>
  </structure>
</design-extraction>
```

## 개발

### 테스트 실행

```bash
pnpm test
```

### 테스트 커버리지

```bash
pnpm test:coverage
```

### 린트

```bash
pnpm lint
```

### 타입 체크

```bash
pnpm typecheck
```

## 프로젝트 구조

```
src/
├── index.ts           # CLI 진입점
├── core/              # 핵심 로직
│   ├── extractor.ts   # 추출
│   ├── optimizer.ts   # 최적화
│   └── packer.ts      # 패킹
├── utils/             # 유틸리티
│   ├── css.ts         # CSS 헬퍼
│   └── xml.ts         # XML 헬퍼
├── types/             # 타입 정의
│   └── index.ts
└── config.ts          # 설정

tests/
├── css-utils.test.ts  # CSS Utils 테스트
├── xml-utils.test.ts  # XML Utils 테스트
├── packer.test.ts     # Packer 테스트
└── fixtures/          # 테스트 데이터
```

## 최적화 기능

추출된 HTML에서 다음 요소들이 자동으로 제거됩니다:

- `<script>` 태그
- HTML 주석
- `display:none`, `visibility:hidden` 요소
- `hidden` 속성이 있는 요소
- 이벤트 핸들러 (onclick, onload 등)
- 긴 텍스트 축약 (h1-h6, button 제외)

## CSS 토큰 분류

CSS 변수(--로 시작)를 자동으로 다음 카테고리로 분류합니다:

- **color**: 색상 관련 변수 (color, background, bg 등)
- **spacing**: 간격 관련 변수 (margin, padding, spacing, gap 등)
- **typography**: 타이포그래피 관련 변수 (font, text, line-height 등)
- **other**: 기타 변수

## 라이선스

MIT
