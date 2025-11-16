import { pack } from '../src/core/packer';
import { OptimizedData } from '../src/types';
import * as fs from 'fs/promises';
import * as path from 'path';

describe('Packer', () => {
  const outputDir = path.join(process.cwd(), 'output');

  beforeEach(async () => {
    // 테스트 전 output 디렉토리 정리
    try {
      const files = await fs.readdir(outputDir);
      await Promise.all(
        files.map(file => fs.unlink(path.join(outputDir, file)))
      );
    } catch (error) {
      // 디렉토리가 없으면 무시
    }
  });

  describe('pack', () => {
    it('output 디렉토리에 XML 파일을 생성해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html><body><p>Test</p></body></html>',
        css: ':root { --color: red; }',
      };

      const filepath = await pack(data);

      expect(filepath).toContain('output');
      expect(filepath).toContain('.xml');

      // 파일이 실제로 생성되었는지 확인
      const exists = await fs.access(filepath).then(() => true).catch(() => false);
      expect(exists).toBe(true);
    });

    it('타임스탬프를 파일명에 포함해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
      };

      const filepath = await pack(data);
      const filename = path.basename(filepath);

      // ISO 타임스탬프가 파일명에 변환되어 포함됨
      expect(filename).toMatch(/\d{4}-\d{2}-\d{2}/);
      expect(filename).toMatch(/\.xml$/);
    });

    it('유효한 XML 내용을 저장해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html><body><p>Test</p></body></html>',
        css: ':root { --primary-color: #3498db; }',
      };

      const filepath = await pack(data);
      const content = await fs.readFile(filepath, 'utf-8');

      expect(content).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(content).toContain('<design-extraction>');
      expect(content).toContain('<url>https://example.com</url>');
      expect(content).toContain('--primary-color');
    });

    it('생성된 파일의 절대 경로를 반환해야 한다', async () => {
      const data: OptimizedData = {
        url: 'https://example.com',
        timestamp: '2025-01-01T00:00:00.000Z',
        html: '<html></html>',
        css: '',
      };

      const filepath = await pack(data);

      expect(path.isAbsolute(filepath)).toBe(true);
    });
  });
});
