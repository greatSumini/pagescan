import * as fs from 'fs/promises';
import * as path from 'path';
import { OptimizedData } from '../types';
import { buildXML } from '../utils/xml';
import { classifyCSSTokens } from '../utils/css';
import { CONFIG } from '../config';

/**
 * 최적화된 데이터를 XML 파일로 패킹하여 저장합니다.
 * @param data 최적화된 데이터
 * @returns 생성된 파일의 절대 경로
 */
export async function pack(data: OptimizedData): Promise<string> {
  // 1. 출력 디렉토리 생성
  const outputDir = path.join(process.cwd(), CONFIG.OUTPUT.DIR);
  await fs.mkdir(outputDir, { recursive: true });

  // 2. 타임스탬프를 파일명으로 변환
  const timestamp = formatTimestampForFilename(data.timestamp);
  const filename = `${timestamp}.xml`;
  const filepath = path.join(outputDir, filename);

  // 3. CSS 토큰 분류
  const tokens = classifyCSSTokens(data.css);

  // 4. XML 생성
  const xml = buildXML({
    url: data.url,
    timestamp: data.timestamp,
    html: data.html,
    css: data.css,
    tokens,
  });

  // 5. 파일 저장
  await fs.writeFile(filepath, xml, 'utf-8');

  // 6. 절대 경로 반환
  return filepath;
}

/**
 * ISO 타임스탬프를 파일명으로 사용 가능한 형식으로 변환합니다.
 * 예: 2025-01-01T12:34:56.789Z -> 2025-01-01T12-34-56-789Z
 * @param isoTimestamp ISO 8601 형식의 타임스탬프
 * @returns 파일명으로 사용 가능한 문자열
 */
function formatTimestampForFilename(isoTimestamp: string): string {
  return isoTimestamp.replace(/:/g, '-').replace(/\./g, '-');
}
