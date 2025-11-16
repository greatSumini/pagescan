import { ExtractedData, OptimizedData } from '../types';

/**
 * 추출된 HTML과 CSS를 최적화합니다.
 * @param data 추출된 원본 데이터
 * @returns 최적화된 데이터
 */
export function optimize(data: ExtractedData): OptimizedData {
  const html = [
    removeScripts,
    removeComments,
    removeEventHandlers,
    removeSVGContents,
    optimizeHead,
    removeMediaSources,
    cleanupLinks,
    filterDataAttributes,
    removeUnnecessaryTags,
    cleanupAttributes,
    optimizeWhitespace,
  ].reduce((acc, fn) => fn(acc), data.html);

  return {
    url: data.url,
    html,
    css: data.css,
    timestamp: data.timestamp,
  };
}

/**
 * 모든 script 태그를 제거합니다.
 */
function removeScripts(html: string): string {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
}

/**
 * HTML 주석을 제거합니다.
 */
function removeComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

/**
 * 인라인 이벤트 핸들러를 제거합니다.
 * (onclick, onload, onerror 등)
 */
function removeEventHandlers(html: string): string {
  return html.replace(/\s+on\w+="[^"]*"/gi, '').replace(/\s+on\w+='[^']*'/gi, '');
}

/**
 * SVG 엘리먼트의 내부 내용을 모두 제거하고 빈 태그로 만듭니다.
 */
function removeSVGContents(html: string): string {
  return html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, (match) => {
    const openingTag = match.match(/<svg\b[^>]*>/i);
    return openingTag ? `${openingTag[0]}</svg>` : match;
  });
}

/**
 * head 섹션을 최소화합니다.
 * - viewport, charset만 유지
 * - title은 UI 컨텍스트를 위해 유지
 * - 나머지 meta, link, base 등은 제거
 */
function optimizeHead(html: string): string {
  return html
    .replace(/<meta\b(?![^>]*(?:charset|name="viewport"))[^>]*>/gi, '')
    .replace(/<link\b(?![^>]*rel="icon")[^>]*>/gi, '')
    .replace(/<base\b[^>]*>/gi, '');
}

/**
 * 이미지 및 미디어 태그의 소스 속성을 제거합니다.
 * - img, video, audio, source, iframe의 src/srcset 제거
 * - 구조적 정보(width, height, alt, class)는 유지
 */
function removeMediaSources(html: string): string {
  return html
    .replace(/(<img\b[^>]*)\s+src="[^"]*"/gi, '$1')
    .replace(/(<img\b[^>]*)\s+srcset="[^"]*"/gi, '$1')
    .replace(/(<video\b[^>]*)\s+src="[^"]*"/gi, '$1')
    .replace(/(<video\b[^>]*)\s+poster="[^"]*"/gi, '$1')
    .replace(/(<audio\b[^>]*)\s+src="[^"]*"/gi, '$1')
    .replace(/(<source\b[^>]*)\s+src="[^"]*"/gi, '$1')
    .replace(/(<iframe\b[^>]*)\s+src="[^"]*"/gi, '$1')
    .replace(/(<embed\b[^>]*)\s+src="[^"]*"/gi, '$1')
    .replace(/(<object\b[^>]*)\s+data="[^"]*"/gi, '$1');
}

/**
 * 의미 없는 링크를 정리합니다.
 * - href="#", "javascript:void(0)" 등 제거
 * - download, ping, rel 속성 제거
 */
function cleanupLinks(html: string): string {
  return html
    .replace(/(<a\b[^>]*)\s+href="#"/gi, '$1')
    .replace(/(<a\b[^>]*)\s+href="javascript:void\(0\)"/gi, '$1')
    .replace(/(<a\b[^>]*)\s+download="[^"]*"/gi, '$1')
    .replace(/(<a\b[^>]*)\s+ping="[^"]*"/gi, '$1')
    .replace(/(<a\b[^>]*)\s+rel="[^"]*"/gi, '$1');
}

/**
 * 분석에 불필요한 data-* 속성을 제거합니다.
 * - 트래킹, 분석 관련 data 속성 제거
 * - UI 컴포넌트 식별 관련은 유지
 */
function filterDataAttributes(html: string): string {
  const unnecessaryDataAttrs = [
    /\s+data-gtm-[^=]*="[^"]*"/gi,
    /\s+data-ga-[^=]*="[^"]*"/gi,
    /\s+data-track-[^=]*="[^"]*"/gi,
    /\s+data-analytics-[^=]*="[^"]*"/gi,
    /\s+data-testid="[^"]*"/gi,
    /\s+data-test="[^"]*"/gi,
    /\s+data-test-[^=]*="[^"]*"/gi,
    /\s+data-src="[^"]*"/gi,
    /\s+data-lazy-[^=]*="[^"]*"/gi,
  ];

  return unnecessaryDataAttrs.reduce(
    (result, pattern) => result.replace(pattern, ''),
    html
  );
}

/**
 * UI/UX 분석에 불필요한 태그를 완전히 제거합니다.
 */
function removeUnnecessaryTags(html: string): string {
  return html
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

/**
 * 빈 속성 및 중복을 정리합니다.
 */
function cleanupAttributes(html: string): string {
  // 1. 중복된 class 제거
  let result = html.replace(/class="([^"]*)"/gi, (match, classes) => {
    const uniqueClasses = [...new Set(classes.trim().split(/\s+/))].join(' ');
    return uniqueClasses ? `class="${uniqueClasses}"` : '';
  });

  // 2. 빈 속성 제거
  const emptyAttrPatterns = [
    /\s+class=""/gi,
    /\s+id=""/gi,
    /\s+style=""/gi,
    /\s+alt=""/gi,
    /\s+title=""/gi,
    /\s+aria-label=""/gi,
    /\s+aria-labelledby=""/gi,
    /\s+aria-describedby=""/gi,
  ];

  return emptyAttrPatterns.reduce(
    (acc, pattern) => acc.replace(pattern, ''),
    result
  );
}

/**
 * 불필요한 공백을 제거하여 크기를 줄입니다.
 * - 연속된 공백을 단일 공백으로
 * - 태그 간 줄바꿈 최소화
 * - pre, code, textarea 내부는 보존
 */
function optimizeWhitespace(html: string): string {
  const preserveTags = ['pre', 'code', 'textarea'];
  const preserved: Map<string, string> = new Map();
  let counter = 0;

  // 1. 보존이 필요한 태그의 내용을 임시 저장
  let result = html;
  preserveTags.forEach((tag) => {
    result = result.replace(
      new RegExp(`(<${tag}\\b[^>]*>)(.*?)<\\/${tag}>`, 'gis'),
      (match, openTag, content) => {
        const placeholder = `__PRESERVE_${counter}__`;
        preserved.set(placeholder, match);
        counter++;
        return placeholder;
      }
    );
  });

  // 2. 공백 최적화
  result = result
    .replace(/\s+/g, ' ') // 연속된 공백을 단일 공백으로
    .replace(/>\s+</g, '><'); // 태그 사이의 공백 제거

  // 3. 보존된 내용 복원
  preserved.forEach((original, placeholder) => {
    result = result.replace(placeholder, original);
  });

  return result;
}
