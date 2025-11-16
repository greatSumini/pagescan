# 프로젝트 구조 설계

## 1. 아키텍처 개요

본 프로젝트는 **Layered Architecture**를 기반으로 설계됩니다. MVP를 빠르게 완성하기 위해 과도한 추상화를 피하고, 핵심 레이어만 구성합니다.

### 1.1 레이어 구성

```
┌─────────────────────────────────────┐
│      Presentation Layer (CLI)       │  - 사용자 인터페이스
├─────────────────────────────────────┤
│      Application Layer (Core)       │  - 비즈니스 로직 조정
├─────────────────────────────────────┤
│     Domain Layer (Pure Logic)       │  - 순수 함수, 도메인 로직
├─────────────────────────────────────┤
│   Infrastructure Layer (Browser)    │  - Puppeteer 추상화
└─────────────────────────────────────┘
```

## 2. 디렉토리 구조

```
src/
├── cli/                        # Presentation Layer
│   ├── index.ts               # CLI 진입점
│   └── commands/              # Commander 명령어 정의
│       └── extract.ts         # extract 명령어
│
├── core/                      # Application Layer
│   ├── extractor.ts          # 추출 프로세스 오케스트레이션
│   ├── optimizer.ts          # 최적화 프로세스 오케스트레이션
│   └── packer.ts             # 패키징 프로세스 오케스트레이션
│
├── domain/                    # Domain Layer (순수 함수)
│   ├── html/
│   │   ├── cleaner.ts        # HTML 정제 순수 함수
│   │   ├── analyzer.ts       # HTML 분석 순수 함수
│   │   └── transformer.ts    # HTML 변환 순수 함수
│   │
│   ├── css/
│   │   ├── parser.ts         # CSS 파싱 순수 함수
│   │   ├── optimizer.ts      # CSS 최적화 순수 함수
│   │   └── tokenizer.ts      # CSS 토큰 분류 순수 함수
│   │
│   ├── xml/
│   │   ├── builder.ts        # XML 구조 생성 순수 함수
│   │   └── formatter.ts      # XML 포맷팅 순수 함수
│   │
│   └── types/                # 도메인 타입 정의
│       ├── html.types.ts
│       ├── css.types.ts
│       ├── extraction.types.ts
│       └── output.types.ts
│
├── infrastructure/            # Infrastructure Layer
│   ├── browser/
│   │   ├── manager.ts        # 브라우저 생명주기 관리
│   │   ├── navigator.ts      # 페이지 네비게이션
│   │   └── extractor.ts      # HTML/CSS 추출
│   │
│   └── filesystem/
│       └── writer.ts         # 파일 시스템 작업
│
├── utils/                     # 공통 유틸리티 (순수 함수)
│   ├── string.ts             # 문자열 처리
│   ├── date.ts               # 날짜 포맷팅
│   └── validation.ts         # 입력 검증
│
└── config/                    # 설정
    └── constants.ts          # 상수 정의

tests/
├── unit/                      # 단위 테스트 (domain layer 중심)
│   ├── domain/
│   │   ├── html/
│   │   │   ├── cleaner.test.ts
│   │   │   ├── analyzer.test.ts
│   │   │   └── transformer.test.ts
│   │   ├── css/
│   │   │   ├── parser.test.ts
│   │   │   ├── optimizer.test.ts
│   │   │   └── tokenizer.test.ts
│   │   └── xml/
│   │       ├── builder.test.ts
│   │       └── formatter.test.ts
│   └── utils/
│       ├── string.test.ts
│       ├── date.test.ts
│       └── validation.test.ts
│
├── integration/               # 통합 테스트
│   ├── extractor.test.ts
│   ├── optimizer.test.ts
│   └── packer.test.ts
│
└── fixtures/                  # 테스트 데이터
    ├── sample.html
    ├── expected-optimized.html
    └── expected-output.xml

output/                        # 생성된 파일 저장 디렉토리
```

## 3. 레이어별 상세 설계

### 3.1 Presentation Layer (CLI)

**책임**: 사용자 입력 처리 및 출력

#### `cli/index.ts`
- Commander 설정 및 프로그램 초기화
- 전역 에러 핸들링

#### `cli/commands/extract.ts`
- URL 입력 받기
- Core layer 호출
- 진행 상황 출력
- 결과 파일 경로 출력

### 3.2 Application Layer (Core)

**책임**: 비즈니스 로직 조정, 레이어 간 데이터 흐름 제어

#### `core/extractor.ts`
```typescript
// 추출 프로세스 오케스트레이션
interface ExtractorConfig {
  url: string;
  waitForUser: boolean;
}

interface ExtractedData {
  html: string;
  css: string;
  metadata: PageMetadata;
}

class Extractor {
  // Infrastructure layer 의존성 주입
  constructor(
    private browserManager: BrowserManager,
    private browserNavigator: BrowserNavigator,
    private browserExtractor: BrowserExtractor
  );

  async extract(config: ExtractorConfig): Promise<ExtractedData>;
}
```

#### `core/optimizer.ts`
```typescript
// 최적화 프로세스 오케스트레이션
interface OptimizerConfig {
  removeScripts: boolean;
  removeHidden: boolean;
  removeComments: boolean;
  // ... 기타 옵션
}

interface OptimizedData {
  html: string;
  css: string;
}

class Optimizer {
  // Domain layer 순수 함수 활용
  async optimize(
    data: ExtractedData,
    config: OptimizerConfig
  ): Promise<OptimizedData>;
}
```

#### `core/packer.ts`
```typescript
// 패키징 프로세스 오케스트레이션
interface PackerConfig {
  outputDir: string;
  format: 'xml';
}

interface PackResult {
  filePath: string;
  timestamp: string;
}

class Packer {
  // Domain layer + Infrastructure layer 활용
  async pack(
    data: OptimizedData,
    metadata: PageMetadata,
    config: PackerConfig
  ): Promise<PackResult>;
}
```

### 3.3 Domain Layer (순수 함수)

**책임**: 비즈니스 로직 구현 (순수 함수, 테스트 용이)

#### `domain/html/cleaner.ts`
```typescript
// 순수 함수: HTML 정제
export function removeScripts(html: string): string;
export function removeMetaTags(html: string, except: string[]): string;
export function removeHiddenElements(html: string): string;
export function removeComments(html: string): string;
export function removeEventHandlers(html: string): string;
export function removeDataAttributes(html: string, keep: string[]): string;
export function truncateLongText(html: string, maxLength: number): string;
export function simplifyImageUrls(html: string): string;
```

#### `domain/html/analyzer.ts`
```typescript
// 순수 함수: HTML 분석
export function extractTextNodes(html: string): TextNode[];
export function findHiddenElements(html: string): ElementInfo[];
export function identifyComponents(html: string): ComponentInfo[];
export function extractMetadata(html: string): PageMetadata;
```

#### `domain/html/transformer.ts`
```typescript
// 순수 함수: HTML 변환
export function applyTransformations(
  html: string,
  transformations: Transformation[]
): string;
```

#### `domain/css/parser.ts`
```typescript
// 순수 함수: CSS 파싱
export function parseCSSRules(css: string): CSSRule[];
export function extractCSSVariables(css: string): CSSVariable[];
export function extractSelectors(css: string): Selector[];
```

#### `domain/css/optimizer.ts`
```typescript
// 순수 함수: CSS 최적화
export function removeUnusedRules(
  rules: CSSRule[],
  usedSelectors: string[]
): CSSRule[];
export function mergeDuplicateRules(rules: CSSRule[]): CSSRule[];
export function removeComments(css: string): string;
```

#### `domain/css/tokenizer.ts`
```typescript
// 순수 함수: CSS 토큰 분류
export function classifyTokens(variables: CSSVariable[]): ClassifiedTokens;
export function categorizeByType(
  variables: CSSVariable[]
): Record<TokenType, CSSVariable[]>;
export function isColorToken(variable: CSSVariable): boolean;
export function isSpacingToken(variable: CSSVariable): boolean;
export function isTypographyToken(variable: CSSVariable): boolean;
```

#### `domain/xml/builder.ts`
```typescript
// 순수 함수: XML 구조 생성
export function buildMetadataSection(metadata: PageMetadata): XMLNode;
export function buildStylesSection(
  tokens: ClassifiedTokens,
  styles: CSSRule[]
): XMLNode;
export function buildStructureSection(
  html: string,
  components: ComponentInfo[]
): XMLNode;
export function buildXMLDocument(sections: XMLSection[]): string;
```

#### `domain/xml/formatter.ts`
```typescript
// 순수 함수: XML 포맷팅
export function formatXML(xml: string, indent: number): string;
export function escapeXMLContent(content: string): string;
export function wrapInCDATA(content: string): string;
```

### 3.4 Infrastructure Layer

**책임**: 외부 시스템과의 통신 (Puppeteer, File System)

#### `infrastructure/browser/manager.ts`
```typescript
// 브라우저 생명주기 관리 (HOF로 공통 로직 추상화)
interface BrowserConfig {
  headless: boolean;
  defaultViewport: Viewport;
}

class BrowserManager {
  private browser: Browser | null = null;
  private page: Page | null = null;

  async launch(config: BrowserConfig): Promise<void>;
  async close(): Promise<void>;
  getPage(): Page;

  // HOF: 브라우저 컨텍스트 자동 관리
  async withBrowser<T>(
    config: BrowserConfig,
    fn: (page: Page) => Promise<T>
  ): Promise<T>;
}
```

#### `infrastructure/browser/navigator.ts`
```typescript
// 페이지 네비게이션
class BrowserNavigator {
  constructor(private page: Page);

  async navigateTo(url: string): Promise<void>;
  async waitForUserInput(message: string): Promise<void>;
  async isPageLoaded(): Promise<boolean>;
}
```

#### `infrastructure/browser/extractor.ts`
```typescript
// HTML/CSS 추출
class BrowserExtractor {
  constructor(private page: Page);

  async extractHTML(): Promise<string>;
  async extractComputedStyles(): Promise<string>;
  async extractMetadata(): Promise<PageMetadata>;
}
```

#### `infrastructure/filesystem/writer.ts`
```typescript
// 파일 시스템 작업
class FileSystemWriter {
  async ensureDirectoryExists(dirPath: string): Promise<void>;
  async writeFile(filePath: string, content: string): Promise<void>;
  async generateTimestampFilename(dir: string, ext: string): Promise<string>;
}
```

## 4. AOP 관점: Higher-Order Functions

반복되는 횡단 관심사(cross-cutting concerns)는 HOF로 추상화합니다.

### 4.1 에러 처리 HOF

```typescript
// utils/error-handler.ts
export function withErrorHandling<T extends (...args: any[]) => any>(
  fn: T,
  errorMessage: string
): T {
  return ((...args: Parameters<T>): ReturnType<T> => {
    try {
      const result = fn(...args);
      if (result instanceof Promise) {
        return result.catch((error) => {
          throw new Error(`${errorMessage}: ${error.message}`);
        }) as ReturnType<T>;
      }
      return result;
    } catch (error) {
      throw new Error(`${errorMessage}: ${(error as Error).message}`);
    }
  }) as T;
}
```

### 4.2 로깅 HOF

```typescript
// utils/logger.ts
export function withLogging<T extends (...args: any[]) => any>(
  fn: T,
  label: string
): T {
  return ((...args: Parameters<T>): ReturnType<T> => {
    console.log(`[${label}] 시작`);
    const result = fn(...args);

    if (result instanceof Promise) {
      return result
        .then((value) => {
          console.log(`[${label}] 완료`);
          return value;
        })
        .catch((error) => {
          console.error(`[${label}] 실패:`, error);
          throw error;
        }) as ReturnType<T>;
    }

    console.log(`[${label}] 완료`);
    return result;
  }) as T;
}
```

### 4.3 브라우저 컨텍스트 HOF (Infrastructure Layer)

```typescript
// infrastructure/browser/manager.ts
async withBrowser<T>(
  config: BrowserConfig,
  fn: (page: Page) => Promise<T>
): Promise<T> {
  try {
    await this.launch(config);
    const page = this.getPage();
    return await fn(page);
  } finally {
    await this.close();
  }
}

// 사용 예시
const result = await browserManager.withBrowser(
  { headless: false },
  async (page) => {
    await navigator.navigateTo(url);
    return await extractor.extractHTML();
  }
);
```

### 4.4 파일 시스템 HOF

```typescript
// utils/filesystem.ts
export async function withTempFile<T>(
  fn: (tempPath: string) => Promise<T>
): Promise<T> {
  const tempPath = generateTempPath();
  try {
    return await fn(tempPath);
  } finally {
    await cleanup(tempPath);
  }
}
```

## 5. 타입 시스템 설계

### 5.1 도메인 타입

```typescript
// domain/types/extraction.types.ts
export interface PageMetadata {
  url: string;
  title: string;
  timestamp: string;
  viewport: Viewport;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface ExtractedData {
  html: string;
  css: string;
  metadata: PageMetadata;
}
```

```typescript
// domain/types/html.types.ts
export interface ElementInfo {
  tag: string;
  classes: string[];
  id?: string;
  attributes: Record<string, string>;
}

export interface TextNode {
  content: string;
  parent: ElementInfo;
}

export interface ComponentInfo {
  type: ComponentType;
  selector: string;
  pattern: string;
}

export enum ComponentType {
  Navigation = 'navigation',
  Card = 'card',
  Button = 'button',
  Form = 'form',
}
```

```typescript
// domain/types/css.types.ts
export interface CSSRule {
  selector: string;
  properties: CSSProperty[];
}

export interface CSSProperty {
  name: string;
  value: string;
}

export interface CSSVariable {
  name: string;
  value: string;
  category?: TokenType;
}

export enum TokenType {
  Color = 'color',
  Spacing = 'spacing',
  Typography = 'typography',
  Size = 'size',
  Other = 'other',
}

export interface ClassifiedTokens {
  colors: CSSVariable[];
  spacing: CSSVariable[];
  typography: CSSVariable[];
  sizes: CSSVariable[];
  others: CSSVariable[];
}
```

```typescript
// domain/types/output.types.ts
export interface XMLSection {
  name: string;
  content: XMLNode;
}

export interface XMLNode {
  tag: string;
  attributes?: Record<string, string>;
  children?: XMLNode[];
  content?: string;
  cdata?: boolean;
}

export interface PackResult {
  filePath: string;
  timestamp: string;
  size: number;
}
```

## 6. 의존성 흐름

```
CLI (index.ts)
  ↓
Commands (extract.ts)
  ↓
Core Layer (extractor.ts, optimizer.ts, packer.ts)
  ↓ ↓
  ↓ └→ Domain Layer (순수 함수들)
  ↓
Infrastructure Layer (browser/*, filesystem/*)
```

**원칙**:
- 상위 레이어만 하위 레이어를 의존
- Domain Layer는 다른 레이어를 의존하지 않음 (순수 함수)
- Infrastructure Layer는 Domain Layer를 의존하지 않음
- Core Layer가 모든 레이어를 조정

## 7. 실행 플로우

```
1. CLI 진입점
   └─ cli/index.ts
      └─ cli/commands/extract.ts

2. URL 입력 받기
   └─ validation.ts (검증)

3. 추출 (Extractor)
   ├─ BrowserManager.launch()
   ├─ BrowserNavigator.navigateTo()
   ├─ BrowserNavigator.waitForUserInput()
   └─ BrowserExtractor.extractHTML/CSS()

4. 최적화 (Optimizer)
   ├─ html/cleaner.ts (순수 함수들)
   │  ├─ removeScripts()
   │  ├─ removeComments()
   │  ├─ removeHiddenElements()
   │  └─ ...
   ├─ html/analyzer.ts
   │  └─ identifyComponents()
   └─ css/optimizer.ts (순수 함수들)
      ├─ removeUnusedRules()
      └─ mergeDuplicateRules()

5. 패키징 (Packer)
   ├─ css/tokenizer.ts
   │  └─ classifyTokens()
   ├─ xml/builder.ts
   │  ├─ buildMetadataSection()
   │  ├─ buildStylesSection()
   │  ├─ buildStructureSection()
   │  └─ buildXMLDocument()
   ├─ xml/formatter.ts
   │  └─ formatXML()
   └─ FileSystemWriter.writeFile()

6. 결과 출력
   └─ CLI에 파일 경로 표시
```

## 8. 테스트 전략

### 8.1 단위 테스트 (Domain Layer 중심)

**목표**: 순수 함수의 정확성 검증

```typescript
// tests/unit/domain/html/cleaner.test.ts
describe('removeScripts', () => {
  it('should remove all script tags', () => {
    const input = '<div><script>alert("test")</script><p>text</p></div>';
    const expected = '<div><p>text</p></div>';
    expect(removeScripts(input)).toBe(expected);
  });

  it('should remove inline scripts', () => {
    const input = '<div><script src="app.js"></script></div>';
    const expected = '<div></div>';
    expect(removeScripts(input)).toBe(expected);
  });
});

describe('removeHiddenElements', () => {
  it('should remove elements with display:none', () => {
    const input = '<div style="display:none">hidden</div><p>visible</p>';
    const expected = '<p>visible</p>';
    expect(removeHiddenElements(input)).toBe(expected);
  });
});
```

```typescript
// tests/unit/domain/css/tokenizer.test.ts
describe('classifyTokens', () => {
  it('should classify color tokens', () => {
    const variables = [
      { name: '--primary-color', value: '#3498db' },
      { name: '--spacing-md', value: '16px' },
    ];

    const result = classifyTokens(variables);

    expect(result.colors).toHaveLength(1);
    expect(result.colors[0].name).toBe('--primary-color');
    expect(result.spacing).toHaveLength(1);
  });
});
```

### 8.2 통합 테스트 (Core Layer)

**목표**: 레이어 간 통합 검증

```typescript
// tests/integration/optimizer.test.ts
describe('Optimizer Integration', () => {
  it('should optimize complete HTML document', async () => {
    const inputData = loadFixture('sample.html');
    const optimizer = new Optimizer();

    const result = await optimizer.optimize(inputData, {
      removeScripts: true,
      removeHidden: true,
      removeComments: true,
    });

    expect(result.html).not.toContain('<script');
    expect(result.html).not.toContain('<!--');
    expect(result.css).toBeDefined();
  });
});
```

### 8.3 E2E 테스트 (전체 플로우)

**목표**: 실제 사용 시나리오 검증

```typescript
// tests/e2e/extract.test.ts
describe('Extract Command E2E', () => {
  it('should extract, optimize, and pack a webpage', async () => {
    // 실제 간단한 HTML 파일을 로컬 서버로 띄우고 테스트
    const testUrl = 'http://localhost:8080/test.html';
    const outputPath = await runExtractCommand(testUrl);

    expect(fs.existsSync(outputPath)).toBe(true);

    const content = fs.readFileSync(outputPath, 'utf-8');
    expect(content).toContain('<design-extraction>');
    expect(content).toContain('<metadata>');
    expect(content).toContain('<styles>');
    expect(content).toContain('<structure>');
  });
});
```

## 9. 설정 및 상수

```typescript
// config/constants.ts
export const CONFIG = {
  BROWSER: {
    HEADLESS: false,
    DEFAULT_VIEWPORT: {
      width: 1920,
      height: 1080,
    },
    TIMEOUT: 30000,
  },

  OUTPUT: {
    DIR: 'output',
    FORMAT: 'xml',
    ENCODING: 'utf-8',
    INDENT: 2,
  },

  OPTIMIZATION: {
    MAX_TEXT_LENGTH: 100,
    KEEP_META_TAGS: ['viewport', 'charset'],
    KEEP_DATA_ATTRIBUTES: ['data-theme', 'data-variant'],
  },

  XML: {
    ROOT_TAG: 'design-extraction',
    SECTIONS: {
      METADATA: 'metadata',
      STYLES: 'styles',
      STRUCTURE: 'structure',
    },
  },
} as const;
```

## 10. 에러 처리 전략

### 10.1 커스텀 에러 클래스

```typescript
// utils/errors.ts
export class ExtractionError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = 'ExtractionError';
  }
}

export class OptimizationError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = 'OptimizationError';
  }
}

export class PackingError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = 'PackingError';
  }
}
```

### 10.2 에러 처리 전략

- Domain Layer: 예외를 던지지 않고, 결과 타입으로 처리 (Option/Result 패턴 고려)
- Core Layer: 비즈니스 에러를 커스텀 에러로 변환
- Infrastructure Layer: 외부 시스템 에러를 래핑
- CLI Layer: 사용자 친화적인 메시지로 변환

## 11. 구현 우선순위

### Phase 1: Core 기능 (MVP)
1. Infrastructure Layer - 브라우저 관리
2. Domain Layer - HTML 정제 기본 기능
3. Core Layer - 기본 추출 플로우
4. CLI Layer - 기본 명령어

### Phase 2: 최적화 기능
1. Domain Layer - CSS 최적화
2. Domain Layer - HTML 분석 및 컴포넌트 인식
3. Core Layer - 최적화 플로우 완성

### Phase 3: 패키징 기능
1. Domain Layer - XML 빌더
2. Domain Layer - CSS 토크나이저
3. Core Layer - 패킹 플로우 완성

### Phase 4: 테스트 및 안정화
1. 단위 테스트 작성
2. 통합 테스트 작성
3. 에러 처리 보강

## 12. 확장 포인트

향후 기능 추가를 위한 확장 가능한 설계:

1. **다양한 출력 포맷**: XML → JSON, Markdown 등
   - `domain/output/` 디렉토리에 포맷별 빌더 추가

2. **플러그인 시스템**: 커스텀 최적화 규칙
   - `domain/plugins/` 디렉토리에 플러그인 인터페이스 정의

3. **LLM 통합**: 직접 분석 요청
   - `core/analyzer.ts` 추가로 LLM API 호출

4. **다중 페이지 추출**: 여러 URL 동시 처리
   - `core/batch-extractor.ts` 추가

## 13. 개발 가이드라인

1. **순수 함수 우선**: Domain Layer는 항상 순수 함수로 작성
2. **작은 함수**: 하나의 함수는 하나의 책임만
3. **타입 안정성**: any 타입 사용 금지, 모든 함수에 명시적 타입 지정
4. **테스트 커버리지**: Domain Layer는 100% 커버리지 목표
5. **에러 핸들링**: 모든 외부 호출에 에러 처리 필수
6. **문서화**: 복잡한 로직에는 JSDoc 주석 작성

---

이 구조는 MVP를 빠르게 완성하면서도 향후 확장이 용이한 설계를 목표로 합니다.
