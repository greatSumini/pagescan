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
