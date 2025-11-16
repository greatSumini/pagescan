# 구현 계획 (Implementation Plan)

## 1. 개요

본 문서는 design-extractor 프로젝트의 구체적인 구현 계획을 담고 있습니다.
TDD(Test-Driven Development) 프로세스를 따르며, 주니어 개발자도 단계별로 구현할 수 있도록 상세히 작성되었습니다.

### 1.1 프로젝트 목표

- 입력된 웹페이지 주소에서 디자인 요소(HTML/CSS)를 추출
- 추출된 내용을 최적화하여 LLM 분석에 적합한 형태로 변환
- 최종적으로 구조화된 XML 파일로 저장

### 1.2 기술 스택

- TypeScript
- Commander (CLI 프레임워크)
- Puppeteer (브라우저 자동화)
- JSDOM (HTML 파싱/조작)
- Jest (테스트 프레임워크)
- pnpm (패키지 매니저)

### 1.3 프로젝트 구조

```
src/
├── index.ts                    # CLI 진입점
├── core/                       # 핵심 비즈니스 로직
│   ├── extractor.ts           # HTML/CSS 추출
│   ├── optimizer.ts           # HTML/CSS 최적화
│   └── packer.ts              # XML 패킹
├── utils/                      # 유틸리티 함수
│   ├── html.ts                # HTML 헬퍼
│   ├── css.ts                 # CSS 헬퍼
│   └── xml.ts                 # XML 헬퍼
├── types/                      # 타입 정의
│   └── index.ts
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

## 2. TDD 프로세스 준수

### 2.1 TDD 사이클

모든 구현은 다음 순서를 따릅니다:

1. **Red**: 실패하는 테스트 작성
2. **Green**: 테스트를 통과하는 최소한의 코드 작성
3. **Refactor**: 코드 개선 (테스트는 계속 통과해야 함)

### 2.2 테스트 우선 원칙

- 구현 코드를 작성하기 전에 **반드시** 테스트를 먼저 작성합니다
- 테스트는 요구사항을 명확히 표현해야 합니다
- 각 함수/모듈은 독립적으로 테스트 가능해야 합니다

## 3. 구현 단계 (Phase)

### Phase 1: 프로젝트 초기 설정

#### 목표
프로젝트 기본 구조와 개발 환경을 설정합니다.

#### 작업 순서

1. **패키지 초기화**
   ```bash
   pnpm init
   ```

2. **TypeScript 설정**
   ```bash
   pnpm add -D typescript @types/node
   pnpm tsc --init
   ```

   **tsconfig.json 설정**:
   ```json
   {
     "compilerOptions": {
       "target": "ES2020",
       "module": "commonjs",
       "lib": ["ES2020"],
       "outDir": "./dist",
       "rootDir": "./src",
       "strict": true,
       "esModuleInterop": true,
       "skipLibCheck": true,
       "forceConsistentCasingInFileNames": true,
       "resolveJsonModule": true
     },
     "include": ["src/**/*"],
     "exclude": ["node_modules", "dist", "tests"]
   }
   ```

3. **의존성 설치**
   ```bash
   # 프로덕션 의존성
   pnpm add commander puppeteer jsdom

   # 개발 의존성
   pnpm add -D jest @types/jest ts-jest
   pnpm add -D @types/jsdom
   pnpm add -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
   ```

4. **Jest 설정**
   ```bash
   pnpm jest --init
   ```

   **jest.config.js 설정**:
   ```javascript
   module.exports = {
     preset: 'ts-jest',
     testEnvironment: 'node',
     roots: ['<rootDir>/tests'],
     testMatch: ['**/*.test.ts'],
     collectCoverageFrom: [
       'src/**/*.ts',
       '!src/**/*.d.ts',
     ],
   };
   ```

5. **ESLint 설정**

   **.eslintrc.js**:
   ```javascript
   module.exports = {
     parser: '@typescript-eslint/parser',
     extends: [
       'eslint:recommended',
       'plugin:@typescript-eslint/recommended',
     ],
     parserOptions: {
       ecmaVersion: 2020,
       sourceType: 'module',
     },
     rules: {
       '@typescript-eslint/no-explicit-any': 'error',
       '@typescript-eslint/explicit-function-return-type': 'warn',
     },
   };
   ```

6. **package.json 스크립트 추가**
   ```json
   {
     "scripts": {
       "build": "tsc",
       "test": "jest",
       "test:watch": "jest --watch",
       "test:coverage": "jest --coverage",
       "lint": "eslint src/**/*.ts",
       "start": "node dist/index.js"
     }
   }
   ```

7. **디렉토리 구조 생성**
   ```bash
   mkdir -p src/core src/utils src/types tests/fixtures output
   ```

#### 완료 조건
- `pnpm test` 실행 시 "No tests found" 메시지 표시
- `pnpm build` 실행 시 에러 없이 완료
- `pnpm lint` 실행 시 에러 없이 완료

---

### Phase 2: 타입 정의 및 설정 파일

#### 목표
프로젝트 전체에서 사용할 타입과 설정을 정의합니다.

#### 작업 순서

1. **타입 정의 작성**

   **파일**: `src/types/index.ts`

   ```typescript
   // 추출된 원본 데이터
   export interface ExtractedData {
     url: string;
     html: string;
     css: string;
     timestamp: string;
   }

   // 최적화된 데이터
   export interface OptimizedData {
     url: string;
     html: string;
     css: string;
     timestamp: string;
   }

   // CSS 토큰
   export interface CSSToken {
     name: string;
     value: string;
     type: 'color' | 'spacing' | 'typography' | 'other';
   }

   // XML 빌드에 필요한 데이터
   export interface XMLData {
     url: string;
     timestamp: string;
     html: string;
     css: string;
     tokens: CSSToken[];
   }
   ```

2. **설정 파일 작성**

   **파일**: `src/config.ts`

   ```typescript
   export const CONFIG = {
     BROWSER: {
       HEADLESS: false,
       VIEWPORT: {
         width: 1920,
         height: 1080,
       },
       WAIT_UNTIL: 'networkidle0' as const,
     },

     OUTPUT: {
       DIR: 'output',
     },

     OPTIMIZATION: {
       TEXT_MAX_LENGTH: 100,
       TEXT_TRUNCATE_EDGE: 50,
     },

     META_TAGS_TO_KEEP: ['viewport', 'charset'],
   } as const;
   ```

#### 완료 조건
- TypeScript 컴파일 에러 없음
- 다른 파일에서 import 가능

---

### Phase 3: Extractor 구현 (추출 기능)

#### 목표
Puppeteer를 사용하여 웹페이지에서 HTML과 CSS를 추출합니다.

#### TDD 순서

##### 3.1 테스트 작성 (Red)

**파일**: `tests/extractor.test.ts`

```typescript
import { extract, waitForEnter, extractComputedStyles } from '../src/core/extractor';
import { ExtractedData } from '../src/types';

// 참고: waitForEnter는 실제 테스트에서 모킹해야 합니다
jest.mock('readline', () => ({
  createInterface: jest.fn(() => ({
    question: jest.fn((query, callback) => callback()),
    close: jest.fn(),
  })),
}));

describe('Extractor', () => {
  describe('extract', () => {
    it('유효한 URL로 페이지를 추출해야 한다', async () => {
      const url = 'https://example.com';

      const result: ExtractedData = await extract(url);

      expect(result.url).toBe(url);
      expect(result.html).toContain('<html');
      expect(result.html).toContain('</html>');
      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp)).toBeInstanceOf(Date);
    }, 30000); // 브라우저 실행 시간 고려

    it('CSS를 추출해야 한다', async () => {
      const url = 'https://example.com';

      const result: ExtractedData = await extract(url);

      expect(result.css).toBeDefined();
      expect(typeof result.css).toBe('string');
    }, 30000);
  });
});
```

##### 3.2 구현 (Green)

**파일**: `src/core/extractor.ts`

```typescript
import puppeteer, { Browser, Page } from 'puppeteer';
import * as readline from 'readline';
import { ExtractedData } from '../types';
import { CONFIG } from '../config';

/**
 * 웹페이지에서 HTML과 CSS를 추출합니다.
 * @param url 추출할 웹페이지 URL
 * @returns 추출된 데이터
 */
export async function extract(url: string): Promise<ExtractedData> {
  let browser: Browser | null = null;

  try {
    // 1. 브라우저 시작
    browser = await puppeteer.launch({
      headless: CONFIG.BROWSER.HEADLESS,
      defaultViewport: CONFIG.BROWSER.VIEWPORT,
    });

    // 2. 새 페이지 생성 및 이동
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: CONFIG.BROWSER.WAIT_UNTIL });

    // 3. 사용자 입력 대기
    await waitForEnter();

    // 4. HTML 추출
    const html = await page.content();

    // 5. CSS 추출
    const css = await extractComputedStyles(page);

    // 6. 결과 반환
    return {
      url,
      html,
      css,
      timestamp: new Date().toISOString(),
    };

  } catch (error) {
    throw new Error(`페이지 추출 실패: ${(error as Error).message}`);
  } finally {
    // 7. 브라우저 종료
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * 사용자가 Enter 키를 누를 때까지 대기합니다.
 */
export async function waitForEnter(): Promise<void> {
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

/**
 * 페이지에서 모든 스타일(style 태그)을 추출합니다.
 * @param page Puppeteer 페이지 객체
 * @returns 추출된 CSS 문자열
 */
export async function extractComputedStyles(page: Page): Promise<string> {
  return page.evaluate(() => {
    const styles: string[] = [];

    // 모든 <style> 태그 수집
    document.querySelectorAll('style').forEach((styleElement) => {
      if (styleElement.textContent) {
        styles.push(styleElement.textContent);
      }
    });

    // 인라인 스타일도 수집 (향후 확장)
    // document.querySelectorAll('[style]').forEach(...)

    return styles.join('\n\n');
  });
}
```

##### 3.3 리팩토링 (Refactor)

테스트가 통과하면 다음을 검토합니다:
- 에러 메시지가 명확한가?
- 함수가 단일 책임을 가지는가?
- 불필요한 코드는 없는가?

#### 완료 조건
- `pnpm test tests/extractor.test.ts` 통과
- 실제 웹사이트에서 HTML/CSS 추출 확인

---

### Phase 4: Optimizer 구현 (최적화 기능)

#### 목표
추출된 HTML/CSS에서 불필요한 요소를 제거하고 최적화합니다.

#### TDD 순서

##### 4.1 테스트 작성 (Red)

**파일**: `tests/optimizer.test.ts`

```typescript
import { optimize } from '../src/core/optimizer';
import { ExtractedData, OptimizedData } from '../src/types';

describe('Optimizer', () => {
  describe('optimize', () => {
    it('스크립트 태그를 제거해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <script>alert("test")</script>
              <script src="app.js"></script>
              <p>Hello</p>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).not.toContain('<script');
      expect(result.html).toContain('<p>Hello</p>');
    });

    it('주석을 제거해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <!-- 이것은 주석입니다 -->
              <p>Content</p>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).not.toContain('<!--');
      expect(result.html).not.toContain('이것은 주석입니다');
      expect(result.html).toContain('<p>Content</p>');
    });

    it('숨겨진 요소를 제거해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <div style="display:none">Hidden 1</div>
              <div style="display: none">Hidden 2</div>
              <div style="visibility:hidden">Hidden 3</div>
              <div hidden>Hidden 4</div>
              <p>Visible</p>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).not.toContain('Hidden 1');
      expect(result.html).not.toContain('Hidden 2');
      expect(result.html).not.toContain('Hidden 3');
      expect(result.html).not.toContain('Hidden 4');
      expect(result.html).toContain('Visible');
    });

    it('이벤트 핸들러 속성을 제거해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <button onclick="alert('click')">Click</button>
              <img onerror="handleError()" src="image.jpg" />
              <div onload="init()">Content</div>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).not.toContain('onclick');
      expect(result.html).not.toContain('onerror');
      expect(result.html).not.toContain('onload');
      expect(result.html).toContain('<button');
      expect(result.html).toContain('Click');
    });

    it('긴 텍스트를 축약해야 한다', () => {
      const longText = 'a'.repeat(200);
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <p>${longText}</p>
              <h1>${longText}</h1>
              <button>${longText}</button>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      // p 태그의 텍스트는 축약되어야 함
      const pMatch = result.html.match(/<p>(.*?)<\/p>/);
      expect(pMatch).toBeTruthy();
      expect(pMatch![1].length).toBeLessThan(longText.length);
      expect(pMatch![1]).toContain('...');

      // h1, button은 그대로 유지
      expect(result.html).toContain(`<h1>${longText}</h1>`);
      expect(result.html).toContain(`<button>${longText}</button>`);
    });

    it('class, id, style 속성은 유지해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <div class="container" id="main" style="color: red;">
                Content
              </div>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).toContain('class="container"');
      expect(result.html).toContain('id="main"');
      expect(result.html).toContain('style="color: red;"');
    });
  });
});
```

##### 4.2 구현 (Green)

**파일**: `src/core/optimizer.ts`

```typescript
import { JSDOM } from 'jsdom';
import { ExtractedData, OptimizedData } from '../types';
import { CONFIG } from '../config';

/**
 * 추출된 HTML과 CSS를 최적화합니다.
 * @param data 추출된 원본 데이터
 * @returns 최적화된 데이터
 */
export function optimize(data: ExtractedData): OptimizedData {
  const dom = new JSDOM(data.html);
  const document = dom.window.document;

  // 1. 스크립트 제거
  removeScripts(document);

  // 2. 주석 제거
  removeComments(document);

  // 3. 숨겨진 요소 제거
  removeHiddenElements(document);

  // 4. 이벤트 핸들러 제거
  removeEventHandlers(document);

  // 5. 긴 텍스트 축약
  truncateLongText(document);

  // 6. CSS 최적화 (현재는 그대로 반환)
  const optimizedCSS = data.css;

  return {
    url: data.url,
    html: dom.serialize(),
    css: optimizedCSS,
    timestamp: data.timestamp,
  };
}

/**
 * 모든 script 태그를 제거합니다.
 */
function removeScripts(document: Document): void {
  document.querySelectorAll('script').forEach((element) => {
    element.remove();
  });
}

/**
 * HTML 주석을 제거합니다.
 */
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

  comments.forEach((comment) => {
    comment.parentNode?.removeChild(comment);
  });
}

/**
 * 숨겨진 요소를 제거합니다.
 * - display: none
 * - visibility: hidden
 * - hidden 속성
 */
function removeHiddenElements(document: Document): void {
  // display:none 제거
  const displayNone = document.querySelectorAll(
    '[style*="display:none"], [style*="display: none"]'
  );
  displayNone.forEach((el) => el.remove());

  // visibility:hidden 제거
  const visibilityHidden = document.querySelectorAll(
    '[style*="visibility:hidden"], [style*="visibility: hidden"]'
  );
  visibilityHidden.forEach((el) => el.remove());

  // hidden 속성 제거
  const hidden = document.querySelectorAll('[hidden]');
  hidden.forEach((el) => el.remove());
}

/**
 * 인라인 이벤트 핸들러를 제거합니다.
 * (onclick, onload, onerror 등)
 */
function removeEventHandlers(document: Document): void {
  const elements = document.querySelectorAll('*');

  elements.forEach((element) => {
    Array.from(element.attributes).forEach((attr) => {
      if (attr.name.startsWith('on')) {
        element.removeAttribute(attr.name);
      }
    });
  });
}

/**
 * 긴 텍스트 노드를 축약합니다.
 * 단, h1~h6와 button 태그는 제외합니다.
 */
function truncateLongText(document: Document): void {
  const walker = document.createTreeWalker(
    document.documentElement,
    NodeFilter.SHOW_TEXT
  );

  const textNodesToTruncate: { node: Text; newText: string }[] = [];
  let node: Node | null;

  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    const text = textNode.textContent || '';

    if (text.trim().length > CONFIG.OPTIMIZATION.TEXT_MAX_LENGTH) {
      const parent = textNode.parentElement;

      // h1~h6, button 태그는 제외
      if (parent && !/^(H[1-6]|BUTTON)$/.test(parent.tagName)) {
        const edge = CONFIG.OPTIMIZATION.TEXT_TRUNCATE_EDGE;
        const truncated = text.slice(0, edge) + '...' + text.slice(-edge);
        textNodesToTruncate.push({ node: textNode, newText: truncated });
      }
    }
  }

  // 실제 텍스트 변경 (walker 순회 후 수행)
  textNodesToTruncate.forEach(({ node, newText }) => {
    node.textContent = newText;
  });
}
```

##### 4.3 리팩토링 (Refactor)

- 각 함수가 단일 책임을 가지는지 확인
- 중복 코드 제거
- 함수명과 변수명이 명확한지 확인

#### 완료 조건
- `pnpm test tests/optimizer.test.ts` 통과
- 모든 테스트 케이스 green

---

### Phase 5: CSS Utils 구현

#### 목표
CSS 토큰을 분류하는 유틸리티 함수를 작성합니다.

#### TDD 순서

##### 5.1 테스트 작성 (Red)

**파일**: `tests/css-utils.test.ts`

```typescript
import { classifyCSSTokens, CSSToken } from '../src/utils/css';

describe('CSS Utils', () => {
  describe('classifyCSSTokens', () => {
    it('CSS 변수가 없으면 빈 배열을 반환해야 한다', () => {
      const css = 'body { margin: 0; }';
      const result = classifyCSSTokens(css);
      expect(result).toEqual([]);
    });

    it('색상 토큰을 인식해야 한다', () => {
      const css = `
        :root {
          --primary-color: #3498db;
          --bg-color: rgba(255, 255, 255, 0.9);
          --text-color: hsl(0, 0%, 20%);
        }
      `;

      const result = classifyCSSTokens(css);

      const colorTokens = result.filter(t => t.type === 'color');
      expect(colorTokens.length).toBe(3);

      expect(colorTokens).toContainEqual({
        name: '--primary-color',
        value: '#3498db',
        type: 'color',
      });
    });

    it('간격 토큰을 인식해야 한다', () => {
      const css = `
        :root {
          --spacing-sm: 8px;
          --spacing-md: 16px;
          --margin-base: 1rem;
        }
      `;

      const result = classifyCSSTokens(css);

      const spacingTokens = result.filter(t => t.type === 'spacing');
      expect(spacingTokens.length).toBe(3);

      expect(spacingTokens).toContainEqual({
        name: '--spacing-sm',
        value: '8px',
        type: 'spacing',
      });
    });

    it('타이포그래피 토큰을 인식해야 한다', () => {
      const css = `
        :root {
          --font-family-base: 'Roboto', sans-serif;
          --font-size-lg: 18px;
          --line-height-base: 1.5;
        }
      `;

      const result = classifyCSSTokens(css);

      const typoTokens = result.filter(t => t.type === 'typography');
      expect(typoTokens.length).toBe(3);

      expect(typoTokens).toContainEqual({
        name: '--font-family-base',
        value: "'Roboto', sans-serif",
        type: 'typography',
      });
    });

    it('분류할 수 없는 토큰은 other로 분류해야 한다', () => {
      const css = `
        :root {
          --border-radius: 4px;
          --z-index-modal: 1000;
        }
      `;

      const result = classifyCSSTokens(css);

      expect(result).toContainEqual({
        name: '--border-radius',
        value: '4px',
        type: 'other',
      });
    });
  });
});
```

##### 5.2 구현 (Green)

**파일**: `src/utils/css.ts`

```typescript
import { CSSToken } from '../types';

/**
 * CSS 문자열에서 CSS 변수를 추출하고 분류합니다.
 * @param css CSS 문자열
 * @returns 분류된 CSS 토큰 배열
 */
export function classifyCSSTokens(css: string): CSSToken[] {
  const tokens: CSSToken[] = [];

  // CSS 변수 추출 정규식 (--로 시작)
  const variableRegex = /--([\w-]+)\s*:\s*([^;]+);/g;
  let match: RegExpExecArray | null;

  while ((match = variableRegex.exec(css)) !== null) {
    const name = `--${match[1]}`;
    const value = match[2].trim();
    const type = detectTokenType(name, value);

    tokens.push({ name, value, type });
  }

  return tokens;
}

/**
 * CSS 토큰의 타입을 자동으로 감지합니다.
 * @param name CSS 변수 이름
 * @param value CSS 변수 값
 * @returns 토큰 타입
 */
function detectTokenType(name: string, value: string): CSSToken['type'] {
  const lowerName = name.toLowerCase();
  const lowerValue = value.toLowerCase();

  // 1. 색상 토큰 감지
  if (isColorToken(lowerName, lowerValue)) {
    return 'color';
  }

  // 2. 간격 토큰 감지
  if (isSpacingToken(lowerName)) {
    return 'spacing';
  }

  // 3. 타이포그래피 토큰 감지
  if (isTypographyToken(lowerName)) {
    return 'typography';
  }

  // 4. 기타
  return 'other';
}

/**
 * 색상 토큰인지 확인합니다.
 */
function isColorToken(name: string, value: string): boolean {
  // 이름에 color, bg, background 등이 포함
  const colorKeywords = ['color', 'bg', 'background', 'border-color', 'fill', 'stroke'];
  const hasColorInName = colorKeywords.some(keyword => name.includes(keyword));

  // 값이 색상 형식인지 확인
  const isColorValue =
    /^#[0-9a-f]{3,8}$/i.test(value) ||  // hex
    value.startsWith('rgb') ||           // rgb, rgba
    value.startsWith('hsl');             // hsl, hsla

  return hasColorInName || isColorValue;
}

/**
 * 간격 토큰인지 확인합니다.
 */
function isSpacingToken(name: string): boolean {
  const spacingKeywords = ['spacing', 'margin', 'padding', 'gap'];
  return spacingKeywords.some(keyword => name.includes(keyword));
}

/**
 * 타이포그래피 토큰인지 확인합니다.
 */
function isTypographyToken(name: string): boolean {
  const typoKeywords = ['font', 'text', 'line-height', 'letter-spacing'];
  return typoKeywords.some(keyword => name.includes(keyword));
}
```

#### 완료 조건
- `pnpm test tests/css-utils.test.ts` 통과

---

### Phase 6: XML Utils 구현

#### 목표
최적화된 데이터를 XML 형식으로 변환하는 유틸리티를 작성합니다.

#### TDD 순서

##### 6.1 테스트 작성 (Red)

**파일**: `tests/xml-utils.test.ts`

```typescript
import { buildXML } from '../src/utils/xml';
import { XMLData, CSSToken } from '../src/types';

describe('XML Utils', () => {
  describe('buildXML', () => {
    it('유효한 XML을 생성해야 한다', () => {
      const data: XMLData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html><body><p>Test</p></body></html>',
        css: 'body { margin: 0; }',
        tokens: [],
      };

      const xml = buildXML(data);

      expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(xml).toContain('<design-extraction>');
      expect(xml).toContain('</design-extraction>');
    });

    it('메타데이터를 포함해야 한다', () => {
      const data: XMLData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
        tokens: [],
      };

      const xml = buildXML(data);

      expect(xml).toContain('<metadata>');
      expect(xml).toContain('<url>https://example.com</url>');
      expect(xml).toContain('<timestamp>2025-01-01T00:00:00.000Z</timestamp>');
    });

    it('CSS 토큰을 카테고리별로 분류해야 한다', () => {
      const tokens: CSSToken[] = [
        { name: '--primary-color', value: '#3498db', type: 'color' },
        { name: '--spacing-sm', value: '8px', type: 'spacing' },
        { name: '--font-base', value: 'Arial', type: 'typography' },
      ];

      const data: XMLData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
        tokens,
      };

      const xml = buildXML(data);

      expect(xml).toContain('<colors>');
      expect(xml).toContain('name="--primary-color"');
      expect(xml).toContain('value="#3498db"');

      expect(xml).toContain('<spacing>');
      expect(xml).toContain('name="--spacing-sm"');

      expect(xml).toContain('<typography>');
      expect(xml).toContain('name="--font-base"');
    });

    it('HTML과 CSS를 CDATA로 래핑해야 한다', () => {
      const data: XMLData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html><body><p>Test & More</p></body></html>',
        css: 'body { margin: 0; }',
        tokens: [],
      };

      const xml = buildXML(data);

      expect(xml).toContain('<html-content><![CDATA[');
      expect(xml).toContain(']]></html-content>');
      expect(xml).toContain('<global-styles><![CDATA[');
      expect(xml).toContain(']]></global-styles>');
    });

    it('특수 문자를 이스케이프해야 한다', () => {
      const data: XMLData = {
        url: 'https://example.com?a=1&b=2',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
        tokens: [
          { name: '--test', value: '<>&"\'', type: 'other' },
        ],
      };

      const xml = buildXML(data);

      expect(xml).toContain('&amp;');  // &
      expect(xml).toContain('&lt;');   // <
      expect(xml).toContain('&gt;');   // >
      expect(xml).toContain('&quot;'); // "
      expect(xml).toContain('&apos;'); // '
    });
  });
});
```

##### 6.2 구현 (Green)

**파일**: `src/utils/xml.ts`

```typescript
import { XMLData, CSSToken } from '../types';

/**
 * XMLData를 XML 문자열로 변환합니다.
 * @param data XML로 변환할 데이터
 * @returns XML 문자열
 */
export function buildXML(data: XMLData): string {
  const colorTokens = data.tokens.filter(t => t.type === 'color');
  const spacingTokens = data.tokens.filter(t => t.type === 'spacing');
  const typographyTokens = data.tokens.filter(t => t.type === 'typography');

  return `<?xml version="1.0" encoding="UTF-8"?>
<design-extraction>
  <metadata>
    <url>${escapeXML(data.url)}</url>
    <timestamp>${data.timestamp}</timestamp>
  </metadata>

  <styles>
    <design-tokens>
      <colors>
${colorTokens.map(t => `        <token name="${escapeXML(t.name)}" value="${escapeXML(t.value)}" />`).join('\n')}
      </colors>
      <spacing>
${spacingTokens.map(t => `        <token name="${escapeXML(t.name)}" value="${escapeXML(t.value)}" />`).join('\n')}
      </spacing>
      <typography>
${typographyTokens.map(t => `        <token name="${escapeXML(t.name)}" value="${escapeXML(t.value)}" />`).join('\n')}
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

/**
 * XML 특수 문자를 이스케이프합니다.
 * @param text 이스케이프할 문자열
 * @returns 이스케이프된 문자열
 */
export function escapeXML(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
```

#### 완료 조건
- `pnpm test tests/xml-utils.test.ts` 통과
- 생성된 XML이 유효한 형식인지 확인

---

### Phase 7: Packer 구현

#### 목표
최적화된 데이터를 XML 파일로 저장합니다.

#### TDD 순서

##### 7.1 테스트 작성 (Red)

**파일**: `tests/packer.test.ts`

```typescript
import { pack } from '../src/core/packer';
import { OptimizedData } from '../src/types';
import * as fs from 'fs/promises';
import * as path from 'path';

describe('Packer', () => {
  const outputDir = path.join(process.cwd(), 'output');

  beforeEach(async () => {
    // 테스트 전 output 디렉토리 정리
    try {
      const files = await fs.readdir(outputDir);
      await Promise.all(
        files.map(file => fs.unlink(path.join(outputDir, file)))
      );
    } catch (error) {
      // 디렉토리가 없으면 무시
    }
  });

  describe('pack', () => {
    it('output 디렉토리에 XML 파일을 생성해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html><body><p>Test</p></body></html>',
        css: ':root { --color: red; }',
      };

      const filepath = await pack(data);

      expect(filepath).toContain('output');
      expect(filepath).toContain('.xml');

      // 파일이 실제로 생성되었는지 확인
      const exists = await fs.access(filepath).then(() => true).catch(() => false);
      expect(exists).toBe(true);
    });

    it('타임스탬프를 파일명에 포함해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
      };

      const filepath = await pack(data);
      const filename = path.basename(filepath);

      // ISO 타임스탬프가 파일명에 변환되어 포함됨
      expect(filename).toMatch(/\d{4}-\d{2}-\d{2}/);
      expect(filename).toEndWith('.xml');
    });

    it('유효한 XML 내용을 저장해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html><body><p>Test</p></body></html>',
        css: ':root { --primary-color: #3498db; }',
      };

      const filepath = await pack(data);
      const content = await fs.readFile(filepath, 'utf-8');

      expect(content).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(content).toContain('<design-extraction>');
      expect(content).toContain('<url>https://example.com</url>');
      expect(content).toContain('--primary-color');
    });

    it('생성된 파일의 절대 경로를 반환해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
      };

      const filepath = await pack(data);

      expect(path.isAbsolute(filepath)).toBe(true);
    });
  });
});
```

##### 7.2 구현 (Green)

**파일**: `src/core/packer.ts`

```typescript
import * as fs from 'fs/promises';
import * as path from 'path';
import { OptimizedData } from '../types';
import { buildXML } from '../utils/xml';
import { classifyCSSTokens } from '../utils/css';
import { CONFIG } from '../config';

/**
 * 최적화된 데이터를 XML 파일로 패킹하여 저장합니다.
 * @param data 최적화된 데이터
 * @returns 생성된 파일의 절대 경로
 */
export async function pack(data: OptimizedData): Promise<string> {
  // 1. 출력 디렉토리 생성
  const outputDir = path.join(process.cwd(), CONFIG.OUTPUT.DIR);
  await fs.mkdir(outputDir, { recursive: true });

  // 2. 타임스탬프를 파일명으로 변환
  const timestamp = formatTimestampForFilename(data.timestamp);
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

  // 6. 절대 경로 반환
  return filepath;
}

/**
 * ISO 타임스탬프를 파일명으로 사용 가능한 형식으로 변환합니다.
 * 예: 2025-01-01T12:34:56.789Z -> 2025-01-01T12-34-56-789Z
 * @param isoTimestamp ISO 8601 형식의 타임스탬프
 * @returns 파일명으로 사용 가능한 문자열
 */
function formatTimestampForFilename(isoTimestamp: string): string {
  return isoTimestamp.replace(/:/g, '-').replace(/\./g, '-');
}
```

#### 완료 조건
- `pnpm test tests/packer.test.ts` 통과
- output 디렉토리에 XML 파일 생성 확인

---

### Phase 8: CLI 진입점 구현

#### 목표
Commander를 사용하여 CLI 진입점을 만들고, 전체 플로우를 연결합니다.

#### TDD 순서

##### 8.1 테스트 작성 (Red)

**파일**: `tests/integration.test.ts`

```typescript
import { extract } from '../src/core/extractor';
import { optimize } from '../src/core/optimizer';
import { pack } from '../src/core/packer';
import * as fs from 'fs/promises';

// 통합 테스트는 실제 웹페이지를 사용하므로 시간이 오래 걸립니다
describe('Integration Test', () => {
  it('전체 플로우가 정상 동작해야 한다', async () => {
    // 참고: waitForEnter는 모킹되어 있어야 합니다
    const url = 'https://example.com';

    // 1. 추출
    const extracted = await extract(url);
    expect(extracted.url).toBe(url);
    expect(extracted.html).toBeTruthy();

    // 2. 최적화
    const optimized = optimize(extracted);
    expect(optimized.html).toBeTruthy();
    expect(optimized.html.length).toBeLessThanOrEqual(extracted.html.length);

    // 3. 패킹
    const filepath = await pack(optimized);
    expect(filepath).toBeTruthy();

    // 4. 파일 검증
    const content = await fs.readFile(filepath, 'utf-8');
    expect(content).toContain('<?xml');
    expect(content).toContain('<design-extraction>');
    expect(content).toContain(url);
  }, 60000); // 1분 타임아웃
});
```

##### 8.2 구현 (Green)

**파일**: `src/index.ts`

```typescript
#!/usr/bin/env node

import { Command } from 'commander';
import { extract } from './core/extractor';
import { optimize } from './core/optimizer';
import { pack } from './core/packer';

const program = new Command();

program
  .name('design-extractor')
  .description('웹페이지에서 디자인 요소를 추출하여 XML로 저장합니다')
  .version('1.0.0')
  .argument('<url>', '추출할 웹페이지 URL')
  .action(async (url: string) => {
    try {
      console.log(`\n=== Design Extractor ===`);
      console.log(`URL: ${url}\n`);

      // 1. 추출
      console.log('🔍 추출 중...');
      const extracted = await extract(url);
      console.log('✅ 추출 완료');

      // 2. 최적화
      console.log('⚡ 최적화 중...');
      const optimized = optimize(extracted);
      console.log('✅ 최적화 완료');

      // 3. 패킹
      console.log('📦 패킹 중...');
      const outputPath = await pack(optimized);
      console.log('✅ 패킹 완료');

      console.log(`\n📄 저장 위치: ${outputPath}\n`);

    } catch (error) {
      console.error('\n❌ 오류 발생:', (error as Error).message);
      process.exit(1);
    }
  });

// 에러가 발생하면 도움말 표시
program.exitOverride();

program.parse(process.argv);
```

##### 8.3 package.json 수정

`package.json`에 bin 필드 추가:

```json
{
  "name": "design-extractor",
  "version": "1.0.0",
  "bin": {
    "design-extractor": "./dist/index.js"
  },
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.ts",
    "start": "node dist/index.js",
    "dev": "tsc && node dist/index.js"
  }
}
```

#### 완료 조건
- `pnpm build` 성공
- `pnpm start <url>` 실행 가능
- 전체 플로우 정상 동작

---

### Phase 9: 테스트 픽스처 준비

#### 목표
테스트에 사용할 샘플 HTML 파일과 예상 출력 XML을 준비합니다.

#### 작업 순서

1. **샘플 HTML 작성**

**파일**: `tests/fixtures/sample.html`

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sample Page</title>
  <style>
    :root {
      --primary-color: #3498db;
      --spacing-md: 16px;
      --font-base: 'Arial', sans-serif;
    }

    body {
      margin: 0;
      font-family: var(--font-base);
    }

    .container {
      padding: var(--spacing-md);
    }
  </style>
</head>
<body>
  <script>
    console.log('This should be removed');
  </script>

  <!-- This is a comment -->

  <div class="container">
    <h1>Hello World</h1>
    <p>This is a sample page.</p>
    <button onclick="alert('test')">Click Me</button>
  </div>

  <div style="display:none">
    Hidden content
  </div>
</body>
</html>
```

2. **예상 XML 작성**

**파일**: `tests/fixtures/expected.xml`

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
        <token name="--font-base" value="'Arial', sans-serif" />
      </typography>
    </design-tokens>

    <global-styles><![CDATA[
    :root {
      --primary-color: #3498db;
      --spacing-md: 16px;
      --font-base: 'Arial', sans-serif;
    }
    body { margin: 0; }
    ]]></global-styles>
  </styles>

  <structure>
    <html-content><![CDATA[
    <html>
      <body>
        <div class="container">
          <h1>Hello World</h1>
          <p>This is a sample page.</p>
          <button>Click Me</button>
        </div>
      </body>
    </html>
    ]]></html-content>
  </structure>
</design-extraction>
```

#### 완료 조건
- 픽스처 파일이 `tests/fixtures/`에 존재
- 테스트에서 활용 가능

---

### Phase 10: 최종 테스트 및 문서화

#### 목표
전체 테스트를 실행하고, README를 작성합니다.

#### 작업 순서

1. **전체 테스트 실행**
   ```bash
   pnpm test
   ```

2. **커버리지 확인**
   ```bash
   pnpm test:coverage
   ```

3. **README 작성**

**파일**: `README.md`

```markdown
# Design Extractor

웹페이지에서 디자인 요소(HTML/CSS)를 추출하고, LLM 분석에 적합한 XML 형식으로 변환하는 CLI 도구입니다.

## 기능

- Puppeteer를 사용한 웹페이지 추출
- 불필요한 요소 제거 및 최적화
- CSS 토큰 자동 분류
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
pnpm start <URL>
```

예시:
```bash
pnpm start https://example.com
```

## 출력

`output/` 디렉토리에 타임스탬프를 파일명으로 하는 XML 파일이 생성됩니다.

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
└── types/             # 타입 정의
    └── index.ts
```

## 라이선스

MIT
```

#### 완료 조건
- 모든 테스트 통과
- README 작성 완료
- 커버리지 80% 이상

---

## 4. 체크리스트

### Phase 1: 프로젝트 초기 설정
- [ ] pnpm 초기화
- [ ] TypeScript 설정
- [ ] 의존성 설치
- [ ] Jest 설정
- [ ] ESLint 설정
- [ ] 디렉토리 구조 생성

### Phase 2: 타입 정의
- [ ] `src/types/index.ts` 작성
- [ ] `src/config.ts` 작성

### Phase 3: Extractor
- [ ] `tests/extractor.test.ts` 작성 (Red)
- [ ] `src/core/extractor.ts` 구현 (Green)
- [ ] 리팩토링 (Refactor)
- [ ] 테스트 통과 확인

### Phase 4: Optimizer
- [ ] `tests/optimizer.test.ts` 작성 (Red)
- [ ] `src/core/optimizer.ts` 구현 (Green)
- [ ] 리팩토링 (Refactor)
- [ ] 테스트 통과 확인

### Phase 5: CSS Utils
- [ ] `tests/css-utils.test.ts` 작성 (Red)
- [ ] `src/utils/css.ts` 구현 (Green)
- [ ] 리팩토링 (Refactor)
- [ ] 테스트 통과 확인

### Phase 6: XML Utils
- [ ] `tests/xml-utils.test.ts` 작성 (Red)
- [ ] `src/utils/xml.ts` 구현 (Green)
- [ ] 리팩토링 (Refactor)
- [ ] 테스트 통과 확인

### Phase 7: Packer
- [ ] `tests/packer.test.ts` 작성 (Red)
- [ ] `src/core/packer.ts` 구현 (Green)
- [ ] 리팩토링 (Refactor)
- [ ] 테스트 통과 확인

### Phase 8: CLI
- [ ] `tests/integration.test.ts` 작성 (Red)
- [ ] `src/index.ts` 구현 (Green)
- [ ] package.json 수정
- [ ] 테스트 통과 확인

### Phase 9: 픽스처
- [ ] `tests/fixtures/sample.html` 작성
- [ ] `tests/fixtures/expected.xml` 작성

### Phase 10: 최종
- [ ] 전체 테스트 통과
- [ ] 커버리지 확인
- [ ] README 작성
- [ ] 실제 웹페이지로 동작 확인

---

## 5. 주의사항

### TDD 원칙 준수

1. **테스트를 먼저 작성**: 구현 전에 항상 테스트를 먼저 작성합니다
2. **최소한의 구현**: 테스트를 통과하는 최소한의 코드만 작성합니다
3. **리팩토링**: 테스트가 통과한 후에만 코드를 개선합니다
4. **하나씩 진행**: 한 번에 하나의 기능만 구현합니다

### 코드 품질

1. **명시적 타입**: any 타입 사용 금지
2. **명확한 함수명**: 함수가 하는 일을 명확히 표현
3. **단일 책임**: 각 함수는 하나의 일만 수행
4. **에러 처리**: 모든 에러는 명확한 메시지와 함께 처리

### 테스트 작성

1. **독립성**: 각 테스트는 독립적으로 실행 가능해야 함
2. **명확성**: 테스트 이름이 무엇을 검증하는지 명확히 표현
3. **완전성**: 정상 케이스와 에러 케이스 모두 테스트
4. **속도**: 테스트는 빠르게 실행되어야 함

---

## 6. 예상 소요 시간

- Phase 1: 0.5일
- Phase 2: 0.5일
- Phase 3: 1일
- Phase 4: 1일
- Phase 5: 0.5일
- Phase 6: 0.5일
- Phase 7: 0.5일
- Phase 8: 0.5일
- Phase 9: 0.5일
- Phase 10: 0.5일

**총 예상 시간**: 6일

---

## 7. 문제 해결 가이드

### Puppeteer 관련

**문제**: 브라우저 실행 실패
**해결**: Chromium 수동 설치 또는 환경 변수 설정

**문제**: 타임아웃 에러
**해결**: 테스트 타임아웃 시간 증가 또는 waitUntil 옵션 조정

### JSDOM 관련

**문제**: DOM 조작 실패
**해결**: JSDOM 버전 확인 및 문서 참조

### 테스트 관련

**문제**: readline 모킹 실패
**해결**: jest.mock() 사용법 확인

**문제**: 비동기 테스트 타임아웃
**해결**: async/await 사용 및 타임아웃 설정

---

## 8. 참고 자료

- [Puppeteer 공식 문서](https://pptr.dev/)
- [JSDOM 공식 문서](https://github.com/jsdom/jsdom)
- [Jest 공식 문서](https://jestjs.io/)
- [Commander.js 공식 문서](https://github.com/tj/commander.js)
- [TypeScript 공식 문서](https://www.typescriptlang.org/)

---

## 9. 다음 단계 (MVP 이후)

MVP 완성 후 다음 개선사항을 고려할 수 있습니다:

1. **CSS 최적화 고도화**: postcss를 사용한 미사용 CSS 제거
2. **컴포넌트 자동 인식**: AI 기반 UI 패턴 분류
3. **다중 페이지 지원**: 여러 페이지 동시 추출
4. **JSON 출력 옵션**: XML 외에 JSON 형식 지원
5. **CLI 옵션 추가**: headless 모드, 타임아웃 설정 등

단, 이러한 기능은 **MVP 완성 후** 실제 필요성이 확인되면 추가합니다.
