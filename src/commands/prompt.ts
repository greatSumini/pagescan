import { extractDesign } from "./base";
import clipboard from "clipboardy";
import { readFileSync } from "fs";
import { basename } from "path";

/**
 * 디자인 추출 후 LLM 프롬프트를 생성하여 클립보드에 복사
 * @param url 추출할 웹페이지 URL
 */
export async function extractWithPrompt(url: string): Promise<void> {
  // 1. 기본 추출 작업 수행
  const outputPath = await extractDesign(url);

  // 2. XML 파일 읽기
  const xmlContent = readFileSync(outputPath, "utf-8");
  const fileName = basename(outputPath);

  // 3. LLM 프롬프트 생성
  const prompt = generateLLMPrompt(url, fileName, xmlContent);

  // 4. 클립보드에 복사
  await clipboard.write(prompt);

  // 5. 사용자에게 알림
  console.log("\n📋 LLM 프롬프트가 클립보드에 복사되었습니다!");
  console.log("━".repeat(50));
  console.log("\n프롬프트 미리보기:");
  console.log("━".repeat(50));
  console.log(prompt.substring(0, 500) + "...\n");
  console.log("━".repeat(50));
  console.log("\n💡 이제 LLM에 붙여넣기(Ctrl+V 또는 Cmd+V)하여 사용하세요!\n");
}

/**
 * LLM을 위한 프롬프트 생성
 */
function generateLLMPrompt(
  url: string,
  fileName: string,
  xmlContent: string
): string {
  return `# 디자인 토큰 추출 프롬프트

당신은 웹 페이지의 HTML과 CSS를 분석하여 디자인 시스템의 토큰을 추출하고, 디자인 가이드를 작성하는 전문가입니다. 제공된 소스 코드를 면밀히 분석하여 재사용 가능한 디자인 토큰을 체계적으로 추출해주세요.

## 목표
HTML과 CSS 소스 코드에서 일관된 패턴을 찾아내고, 디자인 시스템으로 관리할 수 있는 디자인 토큰을 추출합니다.
또한 다음 정보들도 추출하세요.
1. **레이아웃 구조 분석**: HTML 구조와 계층을 파악
2. **컴포넌트 식별**: 재사용 가능한 UI 컴포넌트 패턴 찾기
이후 모든 정보를 바탕으로 최대한 자세한 디자인 가이드를 작성해주세요.
필요한 정보가 있다면 추가로 요청해주세요!

## 추출해야 할 디자인 토큰 카테고리

### 1. 색상 (Color Tokens)
- **Primary/Secondary/Accent 색상**: 브랜드 색상, 주요 UI 색상
- **Semantic 색상**: Success, Warning, Error, Info 관련 색상
- **Neutral 색상**: Gray scale, Background, Border, Text 색상
- **상태별 색상**: Hover, Active, Focus, Disabled 상태의 색상 변화
- **투명도**: rgba, hsla 값 및 opacity 속성

**체크리스트:**
- [ ] 동일한 색상이 여러 곳에서 반복 사용되는가?
- [ ] 색상 변형(밝기, 채도 조정)이 체계적으로 사용되는가?
- [ ] CSS 변수(--custom-property)로 정의된 색상이 있는가?
- [ ] 색상 간 명확한 위계나 관계가 있는가?

### 2. 타이포그래피 (Typography Tokens)
- **Font Family**: 본문용, 제목용, 코드용 폰트
- **Font Size**: 모든 텍스트 크기 (px, rem, em 단위)
- **Font Weight**: 100~900 범위의 두께
- **Line Height**: 행간 값
- **Letter Spacing**: 자간 값
- **Text Transform**: uppercase, lowercase, capitalize

**체크리스트:**
- [ ] 제목(h1~h6)의 크기 체계가 일관적인가?
- [ ] 본문 텍스트의 크기 변형이 규칙적인가?
- [ ] 폰트 스택(font-family)에 fallback이 정의되어 있는가?
- [ ] 반응형에 따라 폰트 크기가 변하는가?

### 3. 간격 (Spacing Tokens)
- **Padding**: 요소 내부 여백
- **Margin**: 요소 외부 여백
- **Gap**: Flexbox/Grid의 gap 속성
- **기본 스케일**: 4px, 8px, 12px, 16px, 24px 등의 패턴

**체크리스트:**
- [ ] 특정 기준값(예: 4px, 8px)의 배수로 간격이 설정되어 있는가?
- [ ] 컴포넌트 간 일관된 간격이 사용되는가?
- [ ] calc() 함수로 동적 간격이 계산되는가?

### 4. 크기 (Sizing Tokens)
- **Width/Height**: 고정 크기, 최소/최대 크기
- **Icon Size**: 아이콘 크기
- **Container Width**: 레이아웃 최대 너비
- **Component Size**: 버튼, 입력 필드 등의 크기 변형

**체크리스트:**
- [ ] 컴포넌트 크기에 Small, Medium, Large 같은 변형이 있는가?
- [ ] max-width, min-width 같은 제약이 일관적으로 사용되는가?

### 5. 테두리 (Border Tokens)
- **Border Width**: 1px, 2px 등
- **Border Style**: solid, dashed, dotted
- **Border Color**: 테두리 색상
- **Border Radius**: 모서리 둥글기

**체크리스트:**
- [ ] 카드, 버튼, 입력 필드에 일관된 border-radius가 사용되는가?
- [ ] 테두리 두께가 표준화되어 있는가?

### 6. 그림자 (Shadow Tokens)
- **Box Shadow**: 요소의 그림자 효과
- **Text Shadow**: 텍스트 그림자
- **레벨별 그림자**: Elevation 단계

**체크리스트:**
- [ ] 여러 단계의 그림자가 정의되어 있는가? (elevation)
- [ ] 그림자 값이 여러 컴포넌트에서 재사용되는가?

### 7. 애니메이션 (Motion Tokens)
- **Transition Duration**: 전환 시간
- **Transition Timing Function**: easing 함수
- **Animation Duration**: 애니메이션 지속 시간
- **Transform**: 변형 효과

**체크리스트:**
- [ ] Hover, Focus 상태에 transition이 일관되게 적용되는가?
- [ ] 애니메이션 지속 시간이 표준화되어 있는가?

### 8. 레이아웃 (Layout Tokens)
- **Breakpoints**: 미디어 쿼리의 중단점
- **Grid Columns**: 그리드 열 개수
- **Container Width**: 컨테이너 최대 너비
- **Z-index**: 레이어 순서

**체크리스트:**
- [ ] 미디어 쿼리가 일관된 breakpoint를 사용하는가?
- [ ] z-index 값이 체계적으로 관리되는가?

## 분석 방법론

### 1단계: 전체 스캔
- CSS 전체를 읽고 반복되는 값들을 파악합니다
- CSS 변수(--custom-property)가 있다면 우선 추출합니다
- 주석으로 설명된 디자인 의도를 확인합니다

### 2단계: 패턴 인식
- 동일하거나 유사한 값이 2회 이상 나타나면 토큰 후보입니다
- 계산된 값(calc, clamp)의 기준값을 찾습니다
- 색상 변형 패턴을 찾습니다 (예: #2563eb → #1e40af)

### 3단계: 토큰 명명
- 용도 기반 명명: \`color-primary-500\`, \`spacing-md\`
- 의미 기반 명명: \`color-success-bg\`, \`button-padding-vertical \`
- 일관된 네이밍 컨벤션 사용

### 4단계: 토큰 그룹화
- 관련된 토큰을 카테고리별로 그룹화합니다
- 스케일(scale)이 있는 경우 명시합니다 (50, 100, 200...)

## 주의사항

⚠️ **중요한 고려사항:**

1. **정확한 값 추출**: 추정하지 말고 실제 코드에 있는 값만 추출하세요
2. **단위 유지**: px, rem, em, % 등 원본 단위를 그대로 유지하세요
3. **컨텍스트 보존**: 해당 값이 어디에 사용되는지 명시하세요
4. **중복 제거**: 동일한 값은 하나의 토큰으로 통합하세요
5. **변형 인식**: hover, active, focus 등의 상태 변형을 별도로 기록하세요
6. **우선순위**: 가장 자주 사용되는 값을 우선 추출하세요
7. **계산 값**: calc(), clamp() 같은 동적 계산은 그대로 기록하세요
8. **벤더 프리픽스**: -webkit-, -moz- 등은 제외하고 표준 속성만 추출하세요

## 출력 형식

결과는 다음 형식으로 JSON 구조로 제공해주세요:
\`\`\`json
{
  "colors": {
    "primary": {
      "50": "#value",
      "500": "#value",
      "900": "#value"
    },
    "semantic": {
      "success": "#value",
      "error": "#value"
    }
  },
  "typography": {
    "fontFamily": {
      "primary": "value"
    },
    "fontSize": {
      "xs": "value",
      "base": "value",
      "xl": "value"
    },
    "fontWeight": {
      "normal": "value",
      "bold": "value"
    },
    "lineHeight": {
      "tight": "value",
      "normal": "value"
    }
  },
  "spacing": {
    "1": "4px",
    "2": "8px",
    "4": "16px"
  },
  "borderRadius": {
    "sm": "value",
    "md": "value",
    "lg": "value"
  },
  "shadows": {
    "sm": "value",
    "md": "value",
    "lg": "value"
  },
  "motion": {
    "duration": {
      "fast": "value",
      "normal": "value"
    },
    "easing": {
      "default": "value"
    }
  },
  "breakpoints": {
    "sm": "value",
    "md": "value",
    "lg": "value"
  }
}
\`\`\`

각 토큰에는 다음 정보를 포함해주세요:
- **value**: 실제 값
- **usage**: 어디에 사용되는지 (선택사항)
- **occurrences**: 몇 번 사용되는지 (선택사항)

## 추가 분석 요청사항

추출된 토큰 외에도 다음을 제공해주세요:

1. **토큰 커버리지**: 전체 CSS 중 토큰화 가능한 비율
2. **일관성 점수**: 디자인 시스템의 일관성 평가 (1-10점)
3. **개선 제안**: 토큰화하면 좋을 추가 패턴
4. **특이사항**: 주목할 만한 디자인 패턴이나 이슈

---
## 웹페이지 디자인 추출 결과

### 출처
- URL: ${url}
- 추출 파일: ${fileName}
- 추출 시간: ${new Date().toISOString()}

### 추출된 디자인 데이터 (XML)

\`\`\`xml
${xmlContent}
\`\`\`
`;
}
