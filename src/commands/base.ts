import { extract } from '../core/extractor';
import { optimize } from '../core/optimizer';
import { pack } from '../core/packer';

/**
 * 웹페이지에서 디자인 요소를 추출하여 XML로 저장하는 기본 동작
 * @param url 추출할 웹페이지 URL
 * @returns 저장된 파일 경로
 */
export async function extractDesign(url: string): Promise<string> {
  console.log(`\n=== PageScan ===`);
  console.log(`URL: ${url}\n`);

  // 1. 추출
  console.log('🔍 추출 중...');
  const extracted = await extract(url);
  console.log('✅ 추출 완료');

  // 2. 최적화
  console.log('⚡ 최적화 중...');
  const optimized = optimize(extracted);
  console.log('✅ 최적화 완료');

  // 3. 패킹
  console.log('📦 패킹 중...');
  const outputPath = await pack(optimized);
  console.log('✅ 패킹 완료');

  console.log(`\n📄 저장 위치: ${outputPath}\n`);

  return outputPath;
}
