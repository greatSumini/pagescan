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
