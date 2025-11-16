# 프로젝트 구조 설계 (최종안)

## 1. 원본 구조에 대한 피드백

### 1.1 주요 문제점

#### 문제 1: 오버엔지니어링
**문제**: MVP를 빠르게 완성한다고 하면서 4개 레이어(Presentation/Application/Domain/Infrastructure)로 과도하게 분리했습니다.

**이유**:
- 이 프로젝트는 간단한 CLI 도구입니다 (URL 입력 → 추출 → 최적화 → 저장)
- 현재 구조는 대규모 엔터프라이즈 애플리케이션을 위한 설계입니다
- Domain Layer의 "순수 함수"를 강조하지만, 실제로는 HTML/CSS 파싱이 주 기능이므로 라이브러리 의존성이 필수입니다

**해결**: 3개 레이어(CLI → Core → Utils)로 충분합니다.

#### 문제 2: 불필요한 추상화
**문제**: HOF(Higher-Order Functions), AOP 패턴, withBrowser/withLogging 등 추상화 패턴을 도입했습니다.

**이유**:
- MVP 단계에서 이런 추상화는 코드를 읽기 어렵게 만듭니다
- try-catch와 console.log로 충분한 것을 복잡하게 래핑했습니다
- 실제로 재사용되는 패턴이 2-3개 이하면 추상화가 오히려 복잡도를 높입니다

**해결**: 필요한 곳에 직접 try-catch를 작성하고, 명시적으로 로그를 출력합니다.

#### 문제 3: 타입 과다 정의
**문제**: 15개 이상의 interface와 enum을 미리 정의했습니다 (ElementInfo, TextNode, ComponentInfo, CSSRule, CSSProperty, XMLNode 등).

**이유**:
- MVP에서는 필요한 최소한의 타입만 정의해야 합니다
- 타입을 미리 정의하면 구현 중 요구사항 변경 시 타입 수정 비용이 큽니다
- Puppeteer와 JSDOM이 이미 제공하는 타입을 재정의할 필요가 없습니다

**해결**: 핵심 데이터 흐름에 필요한 3-4개 타입만 정의합니다.

#### 문제 4: 과도한 모듈 분리
**문제**: 순수 함수를 과도하게 분리했습니다.
```
domain/html/cleaner.ts (8개 함수)
domain/html/analyzer.ts (4개 함수)
domain/html/transformer.ts
domain/css/parser.ts (3개 함수)
domain/css/optimizer.ts (3개 함수)
domain/css/tokenizer.ts (5개 함수)
domain/xml/builder.ts (4개 함수)
domain/xml/formatter.ts (3개 함수)
```

**이유**:
- 30개 이상의 작은 순수 함수로 쪼개면 코드 추적이 어렵습니다
- 각 함수가 어디서 호출되는지 IDE로 찾아야 하는 비용이 큽니다
- 실제로는 htmlOptimizer, cssOptimizer, xmlBuilder 3개 모듈이면 충분합니다

**해결**: 관련된 기능을 하나의 클래스나 모듈로 그룹화합니다.

#### 문제 5: 테스트 구조 복잡도
**문제**: unit/integration/e2e 3단계 테스트를 미리 계획했습니다.

**이유**:
- MVP에서는 주요 기능만 테스트하면 됩니다
- 순수 함수 단위 테스트와 전체 플로우 테스트 2단계면 충분합니다
- 테스트 디렉토리 구조를 미리 만들면 테스트 작성 부담이 커집니다

**해결**: `tests/` 아래 기능별로 평면적으로 배치합니다.

#### 문제 6: 실용성 부족
**문제**: "확장 포인트", "플러그인 시스템", "LLM 통합" 등 미래 기능을 미리 고려했습니다.

**이유**:
- YAGNI(You Aren't Gonna Need It) 원칙 위배입니다
- MVP는 현재 요구사항만 구현해야 합니다
- 필요하지 않은 확장성을 위해 현재 코드를 복잡하게 만들지 마세요

**해결**: 현재 요구사항만 구현하고, 필요할 때 리팩토링합니다.

### 1.2 긍정적인 부분

1. **레이어 의존성 방향**: 상위 → 하위 의존성 원칙은 올바릅니다
2. **타입스크립트 활용**: any 타입 금지, 명시적 타입 지정은 좋습니다
3. **테스트 중요성 인식**: 테스트 코드 작성 계획은 훌륭합니다
4. **에러 처리 고려**: 커스텀 에러 클래스 정의는 좋은 접근입니다 (단, 너무 많지 않게)

## 2. 개선된 구조

### 2.1 레이어 구성 (3-Layer Architecture)

```
┌─────────────────────────────────────┐
│         CLI Layer (Entry)           │  - 사용자 인터페이스
├─────────────────────────────────────┤
│      Core Layer (Business Logic)    │  - 추출/최적화/패킹 로직
├─────────────────────────────────────┤
│      Utils Layer (Libraries)        │  - 재사용 가능한 도구
└─────────────────────────────────────┘
```

**원칙**:
- CLI는 Core만 호출
- Core는 Utils와 외부 라이브러리 사용
- Utils는 순수 함수 (외부 의존성 최소화)

### 2.2 디렉토리 구조

```
src/
├── index.ts                    # CLI 진입점 (commander 설정)
│
├── core/                       # 핵심 비즈니스 로직
│   ├── extractor.ts           # 브라우저로 HTML/CSS 추출
│   ├── optimizer.ts           # HTML/CSS 최적화
│   └── packer.ts              # XML 파일로 패킹
│
├── utils/                      # 유틸리티 함수
│   ├── html.ts                # HTML 파싱/조작 헬퍼
│   ├── css.ts                 # CSS 파싱/분류 헬퍼
│   └── xml.ts                 # XML 생성 헬퍼
│
├── types/                      # 타입 정의
│   └── index.ts               # 모든 타입 정의
│
└── config.ts                   # 설정 및 상수

tests/
├── extractor.test.ts          # 추출 테스트
├── optimizer.test.ts          # 최적화 테스트
├── packer.test.ts             # 패킹 테스트
└── fixtures/                  # 테스트 데이터
    ├── sample.html
    └── expected.xml

output/                         # 생성된 파일 저장
```

**차이점**:
- 4개 레이어 → 3개 레이어
- 30개+ 파일 → 10개 이하 파일
- 3단계 테스트 → 1단계 테스트
- domain/infrastructure 제거 → core/utils로 통합

### 2.3 핵심 모듈 설계

#### `src/index.ts` - CLI 진입점
```typescript
import { Command } from 'commander';
import { extract } from './core/extractor';
import { optimize } from './core/optimizer';
import { pack } from './core/packer';

const program = new Command();

program
  .name('design-extractor')
  .description('웹페이지 디자인 추출 도구')
  .argument('<url>', '추출할 웹페이지 URL')
  .action(async (url: string) => {
    try {
      console.log('추출 시작:', url);

      // 1. 추출
      const extracted = await extract(url);
      console.log('✓ 추출 완료');

      // 2. 최적화
      const optimized = optimize(extracted);
      console.log('✓ 최적화 완료');

      // 3. 패킹
      const outputPath = await pack(optimized);
      console.log('✓ 저장 완료:', outputPath);

    } catch (error) {
      console.error('오류:', (error as Error).message);
      process.exit(1);
    }
  });

program.parse();
```

**특징**:
- 간단명료한 진입점
- 에러 처리를 직접 작성 (HOF 없음)
- 전체 플로우가 한눈에 보임

#### `src/core/extractor.ts` - 추출 로직
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';
import * as readline from 'readline';

export interface ExtractedData {
  url: string;
  html: string;
  css: string;
  timestamp: string;
}

export async function extract(url: string): Promise<ExtractedData> {
  let browser: Browser | null = null;

  try {
    // 브라우저 시작
    browser = await puppeteer.launch({
      headless: false,
      defaultViewport: { width: 1920, height: 1080 },
    });

    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle0' });

    // 사용자 입력 대기
    await waitForEnter();

    // HTML 추출
    const html = await page.content();

    // CSS 추출 (computed styles)
    const css = await extractComputedStyles(page);

    return {
      url,
      html,
      css,
      timestamp: new Date().toISOString(),
    };

  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

async function waitForEnter(): Promise<void> {
  console.log('\n준비되면 Enter를 눌러주세요...');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question('', () => {
      rl.close();
      resolve();
    });
  });
}

async function extractComputedStyles(page: Page): Promise<string> {
  return page.evaluate(() => {
    const styles: string[] = [];

    // 모든 style 태그 수집
    document.querySelectorAll('style').forEach((style) => {
      styles.push(style.textContent || '');
    });

    // 인라인 스타일 수집 (필요시)
    // ...

    return styles.join('\n');
  });
}
```

**특징**:
- 클래스 없이 함수로 구현 (간결함)
- try-finally로 리소스 정리 (HOF 없음)
- Puppeteer 로직이 한 파일에 모여있음 (추적 용이)

#### `src/core/optimizer.ts` - 최적화 로직
```typescript
import { JSDOM } from 'jsdom';
import { ExtractedData } from './extractor';
import { removeUnusedSelectors } from '../utils/css';

export interface OptimizedData {
  url: string;
  html: string;
  css: string;
  timestamp: string;
}

export function optimize(data: ExtractedData): OptimizedData {
  const dom = new JSDOM(data.html);
  const document = dom.window.document;

  // 1. 스크립트 제거
  document.querySelectorAll('script').forEach((el) => el.remove());

  // 2. 주석 제거
  removeComments(document);

  // 3. 숨겨진 요소 제거
  removeHiddenElements(document);

  // 4. 이벤트 핸들러 제거
  removeEventHandlers(document);

  // 5. 긴 텍스트 축약
  truncateLongText(document);

  // 6. CSS 최적화
  const optimizedCSS = removeUnusedSelectors(data.css, document);

  return {
    url: data.url,
    html: document.documentElement.outerHTML,
    css: optimizedCSS,
    timestamp: data.timestamp,
  };
}

function removeComments(document: Document): void {
  const walker = document.createTreeWalker(
    document.documentElement,
    NodeFilter.SHOW_COMMENT
  );

  const comments: Node[] = [];
  let node: Node | null;

  while ((node = walker.nextNode())) {
    comments.push(node);
  }

  comments.forEach((comment) => comment.remove());
}

function removeHiddenElements(document: Document): void {
  // display:none, visibility:hidden 요소 제거
  const hidden = document.querySelectorAll(
    '[style*="display:none"], [style*="display: none"], ' +
    '[style*="visibility:hidden"], [style*="visibility: hidden"], ' +
    '[hidden]'
  );

  hidden.forEach((el) => el.remove());
}

function removeEventHandlers(document: Document): void {
  const elements = document.querySelectorAll('*');

  elements.forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on')) {
        el.removeAttribute(attr.name);
      }
    });
  });
}

function truncateLongText(document: Document): void {
  const textNodes = getTextNodes(document);

  textNodes.forEach((node) => {
    if (node.textContent && node.textContent.length > 100) {
      // h1~h6, button은 제외
      const parent = node.parentElement;
      if (parent && !/^(H[1-6]|BUTTON)$/.test(parent.tagName)) {
        const text = node.textContent;
        node.textContent = text.slice(0, 50) + '...' + text.slice(-50);
      }
    }
  });
}

function getTextNodes(document: Document): Text[] {
  const walker = document.createTreeWalker(
    document.documentElement,
    NodeFilter.SHOW_TEXT
  );

  const textNodes: Text[] = [];
  let node: Node | null;

  while ((node = walker.nextNode())) {
    if (node.textContent?.trim()) {
      textNodes.push(node as Text);
    }
  }

  return textNodes;
}
```

**특징**:
- JSDOM으로 DOM 조작 (라이브러리 활용)
- 작은 헬퍼 함수를 같은 파일에 배치 (응집도)
- 복잡한 타입 없이 Document, Element 활용

#### `src/core/packer.ts` - 패킹 로직
```typescript
import * as fs from 'fs/promises';
import * as path from 'path';
import { OptimizedData } from './optimizer';
import { buildXML } from '../utils/xml';
import { classifyCSSTokens } from '../utils/css';

export async function pack(data: OptimizedData): Promise<string> {
  // 1. 출력 디렉토리 생성
  const outputDir = path.join(process.cwd(), 'output');
  await fs.mkdir(outputDir, { recursive: true });

  // 2. 타임스탬프 파일명 생성
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${timestamp}.xml`;
  const filepath = path.join(outputDir, filename);

  // 3. CSS 토큰 분류
  const tokens = classifyCSSTokens(data.css);

  // 4. XML 생성
  const xml = buildXML({
    url: data.url,
    timestamp: data.timestamp,
    html: data.html,
    css: data.css,
    tokens,
  });

  // 5. 파일 저장
  await fs.writeFile(filepath, xml, 'utf-8');

  return filepath;
}
```

**특징**:
- fs/promises로 직접 파일 작업 (FileSystemWriter 클래스 불필요)
- 단순하고 읽기 쉬운 코드
- Utils 함수 활용

#### `src/utils/css.ts` - CSS 유틸리티
```typescript
export interface CSSToken {
  name: string;
  value: string;
  type: 'color' | 'spacing' | 'typography' | 'other';
}

export function classifyCSSTokens(css: string): CSSToken[] {
  const tokens: CSSToken[] = [];

  // CSS 변수 추출 (--로 시작)
  const variableRegex = /--([\w-]+)\s*:\s*([^;]+);/g;
  let match;

  while ((match = variableRegex.exec(css)) !== null) {
    const name = `--${match[1]}`;
    const value = match[2].trim();
    const type = detectTokenType(name, value);

    tokens.push({ name, value, type });
  }

  return tokens;
}

function detectTokenType(
  name: string,
  value: string
): CSSToken['type'] {
  // 색상
  if (
    name.includes('color') ||
    name.includes('bg') ||
    /^#[0-9a-f]{3,8}$/i.test(value) ||
    value.startsWith('rgb') ||
    value.startsWith('hsl')
  ) {
    return 'color';
  }

  // 간격
  if (
    name.includes('spacing') ||
    name.includes('margin') ||
    name.includes('padding')
  ) {
    return 'spacing';
  }

  // 타이포그래피
  if (
    name.includes('font') ||
    name.includes('text') ||
    name.includes('line')
  ) {
    return 'typography';
  }

  return 'other';
}

export function removeUnusedSelectors(
  css: string,
  document: Document
): string {
  // 간단한 구현: 모든 CSS 유지 (MVP)
  // 향후 개선: postcss 등으로 미사용 CSS 제거
  return css;
}
```

**특징**:
- 실용적인 접근 (removeUnusedSelectors는 일단 모든 CSS 유지)
- 정규식으로 간단하게 구현
- 복잡한 CSS 파싱 라이브러리 나중에 추가 가능

#### `src/utils/xml.ts` - XML 유틸리티
```typescript
import { CSSToken } from './css';

interface XMLData {
  url: string;
  timestamp: string;
  html: string;
  css: string;
  tokens: CSSToken[];
}

export function buildXML(data: XMLData): string {
  const colorTokens = data.tokens.filter((t) => t.type === 'color');
  const spacingTokens = data.tokens.filter((t) => t.type === 'spacing');
  const typographyTokens = data.tokens.filter((t) => t.type === 'typography');

  return `<?xml version="1.0" encoding="UTF-8"?>
<design-extraction>
  <metadata>
    <url>${escapeXML(data.url)}</url>
    <timestamp>${data.timestamp}</timestamp>
  </metadata>

  <styles>
    <design-tokens>
      <colors>
${colorTokens.map((t) => `        <token name="${t.name}" value="${escapeXML(t.value)}" />`).join('\n')}
      </colors>
      <spacing>
${spacingTokens.map((t) => `        <token name="${t.name}" value="${escapeXML(t.value)}" />`).join('\n')}
      </spacing>
      <typography>
${typographyTokens.map((t) => `        <token name="${t.name}" value="${escapeXML(t.value)}" />`).join('\n')}
      </typography>
    </design-tokens>

    <global-styles><![CDATA[
${data.css}
    ]]></global-styles>
  </styles>

  <structure>
    <html-content><![CDATA[
${data.html}
    ]]></html-content>
  </structure>
</design-extraction>`;
}

function escapeXML(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
```

**특징**:
- 템플릿 리터럴로 XML 생성 (간단함)
- XMLNode 인터페이스 불필요
- CDATA로 HTML/CSS 래핑

#### `src/types/index.ts` - 타입 정의
```typescript
// 핵심 타입만 정의 (필요시 추가)

export interface ExtractedData {
  url: string;
  html: string;
  css: string;
  timestamp: string;
}

export interface OptimizedData {
  url: string;
  html: string;
  css: string;
  timestamp: string;
}

export interface CSSToken {
  name: string;
  value: string;
  type: 'color' | 'spacing' | 'typography' | 'other';
}
```

**특징**:
- 최소한의 타입만 정의
- 필요할 때 추가 (YAGNI)

#### `src/config.ts` - 설정
```typescript
export const CONFIG = {
  BROWSER: {
    HEADLESS: false,
    VIEWPORT: {
      width: 1920,
      height: 1080,
    },
  },

  OUTPUT: {
    DIR: 'output',
  },

  TEXT_MAX_LENGTH: 100,
} as const;
```

**특징**:
- 간단한 설정만
- 필요할 때 추가

### 2.4 테스트 구조

```typescript
// tests/optimizer.test.ts
import { optimize } from '../src/core/optimizer';
import * as fs from 'fs';

describe('Optimizer', () => {
  it('스크립트 태그를 제거해야 한다', () => {
    const input = {
      url: 'https://example.com',
      html: '<html><body><script>alert("test")</script><p>Hello</p></body></html>',
      css: '',
      timestamp: new Date().toISOString(),
    };

    const result = optimize(input);

    expect(result.html).not.toContain('<script');
    expect(result.html).toContain('<p>Hello</p>');
  });

  it('숨겨진 요소를 제거해야 한다', () => {
    const input = {
      url: 'https://example.com',
      html: '<html><body><div style="display:none">hidden</div><p>visible</p></body></html>',
      css: '',
      timestamp: new Date().toISOString(),
    };

    const result = optimize(input);

    expect(result.html).not.toContain('display:none');
    expect(result.html).toContain('<p>visible</p>');
  });
});
```

**특징**:
- 기능별 테스트 파일
- 복잡한 디렉토리 구조 없음
- 실제 동작 검증

## 3. 구현 순서

### Phase 1: 기본 플로우 (1-2일)
1. `src/index.ts` - CLI 설정
2. `src/core/extractor.ts` - Puppeteer로 HTML/CSS 추출
3. `src/core/packer.ts` - 간단한 XML 저장
4. 테스트: 실제 웹페이지 추출 → XML 저장 확인

### Phase 2: 최적화 기능 (2-3일)
1. `src/core/optimizer.ts` - HTML 최적화 함수들
2. `src/utils/css.ts` - CSS 토큰 분류
3. `src/utils/xml.ts` - XML 빌더 개선
4. 테스트: 최적화 로직 검증

### Phase 3: 안정화 (1일)
1. 에러 처리 보강
2. 테스트 케이스 추가
3. README 작성

**총 예상 시간**: 4-6일

## 4. 원본 구조와의 비교

| 항목 | 원본 구조 | 개선된 구조 | 이유 |
|------|-----------|-------------|------|
| 레이어 수 | 4개 | 3개 | MVP에 적합한 복잡도 |
| 파일 수 | 30개+ | 10개 이하 | 코드 추적 용이 |
| 타입 정의 | 15개+ | 3-4개 | 필요한 것만 정의 |
| 추상화 | HOF, AOP | 직접 작성 | 명시적이고 읽기 쉬움 |
| 테스트 | 3단계 | 1단계 | MVP에 충분 |
| 구현 시간 | 2-3주 | 4-6일 | 빠른 MVP 완성 |

## 5. 핵심 원칙

1. **KISS (Keep It Simple, Stupid)**: 단순하게 유지
2. **YAGNI (You Aren't Gonna Need It)**: 필요한 것만 구현
3. **직접성 > 추상화**: 명시적인 코드가 읽기 쉽다
4. **빠른 피드백**: 작동하는 코드를 먼저, 리팩토링은 나중에

## 6. 확장 시 고려사항

**만약 이후에 복잡도가 증가한다면:**

1. **CSS 파싱 개선 필요 시**: postcss 라이브러리 도입
2. **컴포넌트 인식 필요 시**: `utils/component.ts` 추가
3. **다중 페이지 지원 필요 시**: `core/batch-extractor.ts` 추가
4. **JSON 출력 필요 시**: `utils/json.ts` 추가

**지금 하지 말아야 할 것:**
- 플러그인 시스템
- 추상 팩토리 패턴
- 의존성 주입 컨테이너
- 이벤트 버스

## 7. 결론

원본 구조는 **엔터프라이즈급 설계**였습니다. 하지만 이 프로젝트는 **간단한 CLI 도구**입니다.

**개선된 구조의 장점**:
- 코드가 간결하고 읽기 쉽다
- 구현 시간이 1/3로 단축된다
- 테스트가 단순하다
- 유지보수가 쉽다
- MVP를 빠르게 완성할 수 있다

**MVP 완성 후**에 실제 필요성이 확인되면 리팩토링하세요. 지금은 **작동하는 코드**를 빠르게 만드는 것이 목표입니다.
