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
          { name: '--color<test>', value: '<>&"\'value', type: 'color' },
        ],
      };

      const xml = buildXML(data);

      // URL의 & 이스케이프 확인
      expect(xml).toContain('https://example.com?a=1&amp;b=2');

      // 토큰 name과 value의 특수 문자 이스케이프 확인
      expect(xml).toContain('name="--color&lt;test&gt;"');
      expect(xml).toContain('value="&lt;&gt;&amp;&quot;&apos;value"');
    });
  });
});
