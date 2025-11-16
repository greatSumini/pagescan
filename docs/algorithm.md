# 알고리즘 설계 문서

## 개요
본 문서는 웹페이지에서 추출한 HTML/CSS를 최적화(optimize)하고 패키징(pack)하는 알고리즘을 설명합니다.
목표는 디자인 가이드 분석을 위한 최소한의 필수 정보만 남기고, LLM이 분석하기 용이한 형태로 데이터를 구조화하는 것입니다.

## 1. Optimize 알고리즘

### 1.1 목적
추출된 HTML에서 디자인 가이드 분석과 무관한 내용을 제거하여 LLM 분석에 필요한 핵심 정보만 남깁니다.

### 1.2 제거 대상 요소

#### 1.2.1 스크립트 관련
- **usecase**: `<script>` 태그 전체 제거
  - JavaScript 코드는 디자인 분석에 불필요
  - 인라인 스크립트, 외부 스크립트 모두 제거

#### 1.2.2 메타 정보
- **usecase**: 디자인과 무관한 메타 태그 제거
  - `<meta>` 태그 중 viewport, charset을 제외한 나머지 제거
  - SEO 관련 메타 태그 (og:, twitter: 등) 제거
  - 단, viewport와 charset은 반응형 디자인 분석에 필요하므로 유지

#### 1.2.3 숨겨진 요소
- **usecase**: 시각적으로 보이지 않는 요소 제거
  - `display: none` 스타일이 적용된 요소
  - `visibility: hidden` 스타일이 적용된 요소
  - `hidden` 속성이 있는 요소
  - `opacity: 0` 요소는 애니메이션/인터랙션 관련일 수 있으므로 유지

#### 1.2.4 주석
- **usecase**: HTML/CSS 주석 제거
  - HTML 주석 `<!-- ... -->`
  - CSS 주석 `/* ... */`

#### 1.2.5 이벤트 핸들러
- **usecase**: 인라인 이벤트 핸들러 속성 제거
  - `onclick`, `onload`, `onerror` 등 on* 속성
  - 디자인 구조는 유지하되 동작 관련 코드만 제거

#### 1.2.6 데이터 속성
- **usecase**: 디자인과 무관한 데이터 속성 제거
  - `data-*` 속성 중 디자인 시스템과 무관한 것 제거
  - 단, `data-theme`, `data-variant` 등 디자인 관련 속성은 유지

### 1.3 유지 대상 요소

#### 1.3.1 구조적 요소
- **usecase**: 레이아웃 구조를 나타내는 모든 HTML 요소 유지
  - `<div>`, `<section>`, `<header>`, `<footer>`, `<nav>` 등
  - semantic HTML 요소 모두 유지

#### 1.3.2 콘텐츠 요소
- **usecase**: 텍스트, 이미지 등 시각적 콘텐츠 유지
  - `<h1>` ~ `<h6>`, `<p>`, `<span>`, `<a>` 등
  - `<img>`, `<svg>` 등 이미지 요소
  - 텍스트 내용은 샘플로 일부만 유지 가능 (긴 텍스트는 줄임)

#### 1.3.3 디자인 관련 속성
- **usecase**: 스타일링 정보를 담은 속성 유지
  - `class`, `id` 속성
  - `style` 인라인 스타일
  - `width`, `height`, `src`, `alt` 등 시각적 속성

#### 1.3.4 CSS 스타일
- **usecase**: 모든 CSS 규칙 유지
  - 인라인 스타일 (`style` 속성)
  - 내부 스타일시트 (`<style>` 태그)
  - 계산된 스타일 (computed styles)

### 1.4 CSS 최적화

#### 1.4.1 미사용 CSS 제거
- **usecase**: DOM에 존재하지 않는 선택자의 CSS 규칙 제거
  - HTML에서 사용되지 않는 클래스의 스타일 제거
  - 존재하지 않는 ID 선택자의 스타일 제거
  - 단, 미디어 쿼리 내부의 규칙은 반응형 디자인 분석을 위해 유지

#### 1.4.2 중복 CSS 제거
- **usecase**: 동일한 선택자의 중복 규칙 병합
  - 같은 선택자에 대한 여러 규칙을 하나로 통합
  - 덮어쓰기 규칙은 최종 적용되는 값만 유지

#### 1.4.3 CSS 변수 유지
- **usecase**: CSS Custom Properties (변수) 모두 유지
  - `:root`의 CSS 변수 (`--primary-color` 등)
  - 디자인 시스템의 핵심 정보이므로 필수 유지

### 1.5 이미지 처리

#### 1.5.1 이미지 URL 처리
- **usecase**: 이미지 소스 정보 간소화
  - Base64 인코딩 이미지는 `[base64-image]`로 대체
  - 실제 URL은 유지하되 쿼리 파라미터는 제거
  - SVG는 코드 전체 유지 (디자인 분석에 유용)

### 1.6 텍스트 컨텐츠 처리

#### 1.6.1 긴 텍스트 축약
- **usecase**: 과도하게 긴 텍스트 내용 줄이기
  - 100자 이상의 텍스트 노드는 앞 50자 + "..." + 뒤 50자로 축약
  - 단, 제목(h1~h6)과 버튼 텍스트는 전체 유지

### 1.7 알고리즘 실행 순서

```
1. HTML DOM 파싱
2. 스크립트 태그 제거
3. 불필요한 메타 태그 제거
4. 숨겨진 요소 제거
5. 주석 제거
6. 이벤트 핸들러 속성 제거
7. 불필요한 데이터 속성 제거
8. 긴 텍스트 축약
9. 이미지 URL 간소화
10. CSS 수집 및 최적화
    - 미사용 CSS 제거
    - 중복 CSS 병합
11. 최적화된 HTML 반환
```

## 2. Pack 알고리즘

### 2.1 목적
최적화된 HTML과 CSS를 LLM이 분석하기 쉬운 XML 형식으로 구조화하여 단일 파일로 패키징합니다.

### 2.2 XML 구조 설계

#### 2.2.1 루트 구조
```xml
<design-extraction>
  <metadata>...</metadata>
  <styles>...</styles>
  <structure>...</structure>
</design-extraction>
```

### 2.3 메타데이터 섹션

#### 2.3.1 추출 정보 기록
- **usecase**: 추출 컨텍스트 정보 저장
  ```xml
  <metadata>
    <url>원본 페이지 URL</url>
    <timestamp>추출 시각 (ISO 8601)</timestamp>
    <viewport>뷰포트 크기</viewport>
    <title>페이지 제목</title>
  </metadata>
  ```

### 2.4 스타일 섹션

#### 2.4.1 CSS 변수 (Design Tokens)
- **usecase**: 디자인 시스템의 핵심 토큰 추출
  ```xml
  <styles>
    <design-tokens>
      <colors>
        <token name="--primary-color" value="#3498db" />
        <token name="--secondary-color" value="#2ecc71" />
      </colors>
      <spacing>
        <token name="--spacing-sm" value="8px" />
        <token name="--spacing-md" value="16px" />
      </spacing>
      <typography>
        <token name="--font-family-base" value="'Roboto', sans-serif" />
        <token name="--font-size-base" value="16px" />
      </typography>
    </design-tokens>
  </styles>
  ```

#### 2.4.2 컴포넌트 스타일
- **usecase**: 주요 UI 컴포넌트의 스타일 그룹화
  ```xml
  <styles>
    <component-styles>
      <component name="button">
        <![CDATA[
        .btn { padding: 10px 20px; border-radius: 4px; }
        .btn-primary { background: var(--primary-color); }
        ]]>
      </component>
    </component-styles>
  </styles>
  ```

#### 2.4.3 전역 스타일
- **usecase**: 페이지 전역 스타일 규칙
  ```xml
  <styles>
    <global-styles>
      <![CDATA[
      body { margin: 0; font-family: var(--font-family-base); }
      * { box-sizing: border-box; }
      ]]>
    </global-styles>
  </styles>
  ```

### 2.5 구조 섹션

#### 2.5.1 HTML 구조 저장
- **usecase**: 최적화된 HTML 구조 포함
  ```xml
  <structure>
    <html-content>
      <![CDATA[
      <body>
        <header class="header">...</header>
        <main class="main">...</main>
        <footer class="footer">...</footer>
      </body>
      ]]>
    </html-content>
  </structure>
  ```

#### 2.5.2 컴포넌트 계층 분석
- **usecase**: 주요 UI 패턴 자동 분류
  ```xml
  <structure>
    <components>
      <component type="navigation" selector=".nav">
        <pattern>Horizontal navigation bar</pattern>
      </component>
      <component type="card" selector=".card">
        <pattern>Content card with image and text</pattern>
      </component>
    </components>
  </structure>
  ```

### 2.6 알고리즘 실행 순서

```
1. 출력 디렉토리 확인/생성
   - output/ 디렉토리가 없으면 생성

2. 타임스탬프 생성
   - 현재 시각을 YYYYMMDD-HHmmss 형식으로 포맷

3. XML 문서 초기화
   - XML 선언 및 루트 요소 생성

4. 메타데이터 작성
   - URL, 타임스탬프, 뷰포트, 제목 추가

5. CSS 분석 및 분류
   - CSS 변수 추출 (--로 시작하는 속성)
   - 색상 토큰 분류 (color, background-color 등)
   - 간격 토큰 분류 (margin, padding 등)
   - 타이포그래피 토큰 분류 (font-* 등)
   - 컴포넌트별 스타일 그룹화
   - 전역 스타일 분리

6. 스타일 섹션 작성
   - design-tokens 작성
   - component-styles 작성
   - global-styles 작성

7. HTML 구조 작성
   - 최적화된 HTML을 CDATA로 래핑하여 추가
   - 주요 컴포넌트 패턴 자동 인식 및 분류

8. XML 파일 저장
   - output/{timestamp}.xml 경로에 저장
   - UTF-8 인코딩, 들여쓰기 포맷팅 적용

9. 파일 경로 반환
   - 생성된 파일의 절대 경로 반환
```

### 2.7 CSS 토큰 자동 분류 규칙

#### 2.7.1 색상 토큰
- **usecase**: 색상 관련 CSS 속성 인식
  - 속성명에 `color`, `background`, `border-color`, `fill`, `stroke` 포함
  - 값이 색상 형식 (hex, rgb, rgba, hsl, named color)

#### 2.7.2 간격 토큰
- **usecase**: 공간 관련 CSS 속성 인식
  - 속성명에 `margin`, `padding`, `gap`, `spacing` 포함
  - 값이 길이 단위 (px, rem, em, %)

#### 2.7.3 타이포그래피 토큰
- **usecase**: 폰트 관련 CSS 속성 인식
  - 속성명에 `font`, `line-height`, `letter-spacing`, `text` 포함

#### 2.7.4 크기 토큰
- **usecase**: 크기 관련 CSS 속성 인식
  - 속성명에 `width`, `height`, `size` 포함

### 2.8 컴포넌트 패턴 자동 인식

#### 2.8.1 네비게이션 패턴
- **usecase**: 네비게이션 요소 인식
  - `<nav>` 태그 또는 `navigation`, `navbar`, `menu` 클래스명
  - 수평/수직 레이아웃 분석

#### 2.8.2 카드 패턴
- **usecase**: 카드 형태 컴포넌트 인식
  - `card`, `item`, `panel` 클래스명
  - 이미지 + 텍스트 조합 구조

#### 2.8.3 버튼 패턴
- **usecase**: 버튼 컴포넌트 인식
  - `<button>` 태그 또는 `btn`, `button` 클래스명
  - variant별 분류 (primary, secondary, outline 등)

#### 2.8.4 폼 패턴
- **usecase**: 폼 관련 컴포넌트 인식
  - `<form>`, `<input>`, `<select>` 등
  - 레이블, 입력, 오류 메시지 구조

## 3. 성능 최적화 고려사항

### 3.1 메모리 효율성
- **usecase**: 대용량 HTML 처리
  - 스트림 처리 대신 DOM 파싱 사용 (MVP 단계에서는 적정 크기만 처리)
  - 불필요한 복사 최소화

### 3.2 처리 속도
- **usecase**: 빠른 추출 보장
  - 정규식 사용 최소화, DOM API 활용
  - CSS 파싱은 전용 라이브러리 사용 고려 (postcss, css-tree 등)

### 3.3 오류 처리
- **usecase**: 안정적인 실행
  - 잘못된 HTML 구조에 대한 fallback 처리
  - CSS 파싱 오류 시 해당 규칙만 스킵하고 계속 진행
  - XML 생성 실패 시 원본 HTML이라도 저장

## 4. 테스트 시나리오

### 4.1 Optimize 테스트
1. 스크립트 태그가 모두 제거되는지 확인
2. 숨겨진 요소가 제거되는지 확인
3. 주석이 제거되는지 확인
4. 필수 속성(class, id, style)이 유지되는지 확인
5. CSS 변수가 유지되는지 확인
6. 미사용 CSS가 제거되는지 확인

### 4.2 Pack 테스트
1. 유효한 XML이 생성되는지 확인
2. 타임스탬프 파일명이 정확한지 확인
3. 메타데이터가 올바르게 포함되는지 확인
4. CSS 토큰이 올바르게 분류되는지 확인
5. HTML 구조가 CDATA로 올바르게 래핑되는지 확인
6. 파일이 output/ 디렉토리에 생성되는지 확인

### 4.3 통합 테스트
1. 실제 웹페이지 추출 → 최적화 → 패키징 전체 플로우 테스트
2. 다양한 크기의 HTML 처리 테스트
3. 특수문자가 포함된 콘텐츠 처리 테스트
4. 생성된 XML을 LLM에 입력하여 파싱 가능성 확인

## 5. 확장 가능성

### 5.1 향후 개선 방향
- AI 기반 컴포넌트 분류 정확도 향상
- 반응형 디자인 breakpoint 자동 분석
- 디자인 토큰 자동 네이밍 제안
- 여러 페이지 비교 분석 기능
- JSON 포맷 출력 옵션 추가
