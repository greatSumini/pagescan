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
