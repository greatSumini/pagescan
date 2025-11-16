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
