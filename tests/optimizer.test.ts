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

    it('SVG 엘리먼트의 내부 내용을 제거해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="red"/>
                <path d="M10 10 L90 90" stroke="blue"/>
              </svg>
              <p>Content</p>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).toContain('<svg');
      expect(result.html).toContain('</svg>');
      expect(result.html).not.toContain('<circle');
      expect(result.html).not.toContain('<path');
      expect(result.html).toContain('width="100"');
      expect(result.html).toContain('height="100"');
      expect(result.html).toContain('<p>Content</p>');
    });

    it('중첩된 SVG 엘리먼트도 처리해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <div>
                <svg class="icon" width="50" height="50">
                  <g>
                    <rect x="0" y="0" width="50" height="50"/>
                  </g>
                </svg>
              </div>
              <svg id="logo" viewBox="0 0 200 200">
                <text x="10" y="20">Logo</text>
              </svg>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).toContain('<svg class="icon" width="50" height="50"></svg>');
      expect(result.html).toContain('<svg id="logo" viewBox="0 0 200 200"></svg>');
      expect(result.html).not.toContain('<g>');
      expect(result.html).not.toContain('<rect');
      expect(result.html).not.toContain('<text');
    });

    it('SVG 속성은 유지해야 한다', () => {
      const input: ExtractedData = {
        url: 'https://example.com',
        html: `
          <html>
            <body>
              <svg class="my-svg" id="svg-1" width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="40"/>
              </svg>
            </body>
          </html>
        `,
        css: '',
        timestamp: new Date().toISOString(),
      };

      const result: OptimizedData = optimize(input);

      expect(result.html).toContain('class="my-svg"');
      expect(result.html).toContain('id="svg-1"');
      expect(result.html).toContain('width="100"');
      expect(result.html).toContain('height="100"');
      expect(result.html).toContain('viewBox="0 0 100 100"');
      expect(result.html).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(result.html).not.toContain('<circle');
    });

    describe('optimizeHead', () => {
      it('불필요한 meta 태그를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width">
                <meta name="description" content="Page description">
                <meta name="keywords" content="test, keywords">
                <meta property="og:title" content="OG Title">
                <meta name="twitter:card" content="summary">
                <title>Page Title</title>
              </head>
              <body>Content</body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).toContain('<meta charset="UTF-8">');
        expect(result.html).toContain('<meta name="viewport"');
        expect(result.html).toContain('<title>Page Title</title>');
        expect(result.html).not.toContain('description');
        expect(result.html).not.toContain('keywords');
        expect(result.html).not.toContain('og:title');
        expect(result.html).not.toContain('twitter:card');
      });

      it('불필요한 link 태그를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <head>
                <link rel="canonical" href="https://example.com">
                <link rel="alternate" href="https://example.com/es">
                <link rel="preload" href="font.woff2">
                <link rel="prefetch" href="next-page.html">
                <link rel="stylesheet" href="styles.css">
              </head>
              <body>Content</body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('canonical');
        expect(result.html).not.toContain('alternate');
        expect(result.html).not.toContain('preload');
        expect(result.html).not.toContain('prefetch');
      });

      it('base 태그를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <head>
                <base href="https://example.com/">
                <title>Test</title>
              </head>
              <body>Content</body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('<base');
      });
    });

    describe('removeMediaSources', () => {
      it('이미지 src와 srcset을 제거하되 레이아웃 정보는 유지해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <img src="image.jpg" srcset="image-2x.jpg 2x" width="300" height="200" alt="Test Image" class="photo">
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('src="image.jpg"');
        expect(result.html).not.toContain('srcset=');
        expect(result.html).toContain('width="300"');
        expect(result.html).toContain('height="200"');
        expect(result.html).toContain('alt="Test Image"');
        expect(result.html).toContain('class="photo"');
      });

      it('Base64 인코딩된 이미지 src를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" alt="Pixel">
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('data:image');
        expect(result.html).not.toContain('base64');
        expect(result.html).toContain('alt="Pixel"');
      });

      it('video와 audio의 src를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <video src="video.mp4" poster="poster.jpg" width="640" height="360" controls></video>
                <audio src="audio.mp3" controls></audio>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('src="video.mp4"');
        expect(result.html).not.toContain('src="audio.mp3"');
        expect(result.html).not.toContain('poster="poster.jpg"');
        expect(result.html).toContain('width="640"');
        expect(result.html).toContain('height="360"');
        expect(result.html).toContain('controls');
      });

      it('iframe과 embed의 src를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <iframe src="https://youtube.com/embed/abc" width="560" height="315"></iframe>
                <embed src="file.pdf" type="application/pdf">
                <object data="flash.swf" type="application/x-shockwave-flash"></object>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('src="https://youtube.com');
        expect(result.html).not.toContain('src="file.pdf"');
        expect(result.html).not.toContain('data="flash.swf"');
        expect(result.html).toContain('width="560"');
        expect(result.html).toContain('height="315"');
      });
    });

    describe('cleanupLinks', () => {
      it('의미 없는 href를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <a href="#">Link 1</a>
                <a href="javascript:void(0)">Link 2</a>
                <a href="https://example.com" class="real-link">Link 3</a>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('href="#"');
        expect(result.html).not.toContain('javascript:void(0)');
        expect(result.html).toContain('href="https://example.com"');
      });

      it('download, ping, rel 속성을 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <a href="/file.pdf" download="document.pdf">Download</a>
                <a href="/page" ping="/track">Link</a>
                <a href="/external" rel="nofollow sponsored">External</a>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('download=');
        expect(result.html).not.toContain('ping=');
        expect(result.html).not.toContain('rel=');
        expect(result.html).toContain('href="/file.pdf"');
        expect(result.html).toContain('href="/page"');
      });
    });

    describe('filterDataAttributes', () => {
      it('트래킹 관련 data 속성을 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <div data-gtm-id="123" data-ga-event="click" data-track-category="button">
                  <button data-analytics-label="submit">Submit</button>
                </div>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('data-gtm');
        expect(result.html).not.toContain('data-ga');
        expect(result.html).not.toContain('data-track');
        expect(result.html).not.toContain('data-analytics');
      });

      it('테스트 관련 data 속성을 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <div data-testid="container" data-test="component">
                  Content
                </div>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('data-testid');
        expect(result.html).not.toContain('data-test');
      });

      it('지연 로딩 관련 data 속성을 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <img data-src="image.jpg" data-lazy-src="lazy.jpg" alt="Image">
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('data-src');
        expect(result.html).not.toContain('data-lazy');
      });

      it('UI 컴포넌트 관련 data 속성은 유지해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <div data-component="card" data-type="primary" data-state="active" data-variant="large">
                  Component
                </div>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).toContain('data-component="card"');
        expect(result.html).toContain('data-type="primary"');
        expect(result.html).toContain('data-state="active"');
        expect(result.html).toContain('data-variant="large"');
      });
    });

    describe('removeUnnecessaryTags', () => {
      it('noscript 태그를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <noscript>
                  <p>JavaScript를 활성화해주세요.</p>
                </noscript>
                <p>Main content</p>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('<noscript');
        expect(result.html).not.toContain('JavaScript를 활성화');
        expect(result.html).toContain('Main content');
      });

      it('template 태그를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <template id="my-template">
                  <div>Template content</div>
                </template>
                <div>Real content</div>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('<template');
        expect(result.html).not.toContain('Template content');
        expect(result.html).toContain('Real content');
      });

      it('style 태그를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <head>
                <style type="text/css">
                  body { color: red; }
                </style>
              </head>
              <body>Content</body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('<style');
        expect(result.html).not.toContain('color: red');
      });

      it('link[rel="stylesheet"]를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <head>
                <link rel="stylesheet" href="styles.css">
              </head>
              <body>Content</body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('stylesheet');
      });
    });

    describe('optimizeWhitespace', () => {
      it('연속된 공백을 단일 공백으로 변환해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <p>Hello     World</p>
                <div>Multiple


                newlines</div>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).toContain('Hello World');
        expect(result.html).toContain('Multiple newlines');
        expect(result.html).not.toContain('     ');
      });

      it('태그 사이의 불필요한 공백을 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <div>
                  <p>Text</p>
                </div>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        const whitespaceCount = (result.html.match(/>\s+</g) || []).length;
        expect(whitespaceCount).toBeLessThan(5);
      });

      it('pre와 code 태그 내부 공백은 보존해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <pre>
function test() {
  return true;
}
                </pre>
                <code>const x    = 5;</code>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).toContain('function test()');
        expect(result.html).toContain('  return true;');
        expect(result.html).toContain('const x    = 5;');
      });

      it('textarea 내부 공백은 보존해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <textarea>
Line 1
  Line 2
    Line 3
                </textarea>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).toContain('Line 1');
        expect(result.html).toContain('  Line 2');
        expect(result.html).toContain('    Line 3');
      });
    });

    describe('cleanupAttributes', () => {
      it('빈 속성을 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <div class="" id="" style="">Content</div>
                <img alt="" title="">
                <button aria-label="">Click</button>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).not.toContain('class=""');
        expect(result.html).not.toContain('id=""');
        expect(result.html).not.toContain('style=""');
        expect(result.html).not.toContain('alt=""');
        expect(result.html).not.toContain('title=""');
        expect(result.html).not.toContain('aria-label=""');
      });

      it('중복된 class를 제거해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <body>
                <div class="btn btn btn-primary">Button</div>
                <span class="icon icon text text">Text</span>
              </body>
            </html>
          `,
          css: '',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        expect(result.html).toContain('class="btn btn-primary"');
        expect(result.html).toContain('class="icon text"');
        expect(result.html).not.toContain('btn btn btn');
        expect(result.html).not.toContain('icon icon');
        expect(result.html).not.toContain('text text');
      });
    });

    describe('통합 테스트', () => {
      it('모든 최적화를 적용한 복잡한 HTML을 처리해야 한다', () => {
        const input: ExtractedData = {
          url: 'https://example.com',
          html: `
            <html>
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width">
                <meta name="description" content="Description">
                <meta property="og:title" content="Title">
                <link rel="canonical" href="https://example.com">
                <link rel="stylesheet" href="styles.css">
                <style>body { margin: 0; }</style>
                <title>Test Page</title>
                <script>console.log('test');</script>
              </head>
              <body>
                <!-- Main content -->
                <header class="header header" id="">
                  <img src="data:image/png;base64,ABC123" srcset="logo-2x.png 2x" width="100" height="50" alt="Logo">
                </header>
                <nav>
                  <a href="#" onclick="navigate()">Home</a>
                  <a href="javascript:void(0)" download="file.pdf">Download</a>
                </nav>
                <main>
                  <div data-gtm-id="123" data-component="card" class="">
                    <h1>Hello     World</h1>
                    <p   class="text text">


                      Content
                    </p>
                  </div>
                  <svg width="50" height="50">
                    <circle cx="25" cy="25" r="20"/>
                  </svg>
                  <noscript>Enable JS</noscript>
                </main>
                <template id="tmpl"><div>Template</div></template>
              </body>
            </html>
          `,
          css: 'body { margin: 0; }',
          timestamp: new Date().toISOString(),
        };

        const result: OptimizedData = optimize(input);

        // 유지되어야 할 것들
        expect(result.html).toContain('<meta charset="UTF-8">');
        expect(result.html).toContain('name="viewport"');
        expect(result.html).toContain('<title>Test Page</title>');
        expect(result.html).toContain('width="100"');
        expect(result.html).toContain('height="50"');
        expect(result.html).toContain('alt="Logo"');
        expect(result.html).toContain('data-component="card"');
        expect(result.html).toContain('Hello World');
        expect(result.html).toContain('Content');

        // 제거되어야 할 것들
        expect(result.html).not.toContain('description');
        expect(result.html).not.toContain('og:title');
        expect(result.html).not.toContain('canonical');
        expect(result.html).not.toContain('stylesheet');
        expect(result.html).not.toContain('<style');
        expect(result.html).not.toContain('<script');
        expect(result.html).not.toContain('console.log');
        expect(result.html).not.toContain('<!--');
        expect(result.html).not.toContain('onclick');
        expect(result.html).not.toContain('href="#"');
        expect(result.html).not.toContain('javascript:void');
        expect(result.html).not.toContain('download=');
        expect(result.html).not.toContain('src="data:image');
        expect(result.html).not.toContain('srcset=');
        expect(result.html).not.toContain('data-gtm');
        expect(result.html).not.toContain('class=""');
        expect(result.html).not.toContain('id=""');
        expect(result.html).not.toContain('header header');
        expect(result.html).not.toContain('text text');
        expect(result.html).not.toContain('<circle');
        expect(result.html).not.toContain('<noscript');
        expect(result.html).not.toContain('<template');
      });
    });
  });
});
