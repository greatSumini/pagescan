import { extract, waitForEnter, extractComputedStyles } from '../src/core/extractor';
import { ExtractedData } from '../src/types';

// waitForEnter를 모킹하여 자동으로 통과하도록 설정
jest.mock('../src/core/extractor', () => {
  const actual = jest.requireActual('../src/core/extractor');
  return {
    ...actual,
    waitForEnter: jest.fn().mockResolvedValue(undefined),
  };
});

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
