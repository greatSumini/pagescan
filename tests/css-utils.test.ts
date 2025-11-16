import { classifyCSSTokens } from '../src/utils/css';
import { CSSToken } from '../src/types';

describe('CSS Utils', () => {
  describe('classifyCSSTokens', () => {
    it('CSS 변수가 없으면 빈 배열을 반환해야 한다', () => {
      const css = 'body { margin: 0; }';
      const result = classifyCSSTokens(css);
      expect(result).toEqual([]);
    });

    it('색상 토큰을 인식해야 한다', () => {
      const css = `
        :root {
          --primary-color: #3498db;
          --bg-color: rgba(255, 255, 255, 0.9);
          --text-color: hsl(0, 0%, 20%);
        }
      `;

      const result = classifyCSSTokens(css);

      const colorTokens = result.filter(t => t.type === 'color');
      expect(colorTokens.length).toBe(3);

      expect(colorTokens).toContainEqual({
        name: '--primary-color',
        value: '#3498db',
        type: 'color',
      });
    });

    it('간격 토큰을 인식해야 한다', () => {
      const css = `
        :root {
          --spacing-sm: 8px;
          --spacing-md: 16px;
          --margin-base: 1rem;
        }
      `;

      const result = classifyCSSTokens(css);

      const spacingTokens = result.filter(t => t.type === 'spacing');
      expect(spacingTokens.length).toBe(3);

      expect(spacingTokens).toContainEqual({
        name: '--spacing-sm',
        value: '8px',
        type: 'spacing',
      });
    });

    it('타이포그래피 토큰을 인식해야 한다', () => {
      const css = `
        :root {
          --font-family-base: 'Roboto', sans-serif;
          --font-size-lg: 18px;
          --line-height-base: 1.5;
        }
      `;

      const result = classifyCSSTokens(css);

      const typoTokens = result.filter(t => t.type === 'typography');
      expect(typoTokens.length).toBe(3);

      expect(typoTokens).toContainEqual({
        name: '--font-family-base',
        value: "'Roboto', sans-serif",
        type: 'typography',
      });
    });

    it('분류할 수 없는 토큰은 other로 분류해야 한다', () => {
      const css = `
        :root {
          --border-radius: 4px;
          --z-index-modal: 1000;
        }
      `;

      const result = classifyCSSTokens(css);

      expect(result).toContainEqual({
        name: '--border-radius',
        value: '4px',
        type: 'other',
      });
    });
  });
});
