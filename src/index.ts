#!/usr/bin/env node

import { Command } from 'commander';
import { extract } from './core/extractor';
import { optimize } from './core/optimizer';
import { pack } from './core/packer';

const program = new Command();

program
  .name('design-extractor')
  .description('웹페이지에서 디자인 요소를 추출하여 XML로 저장합니다')
  .version('1.0.0')
  .argument('<url>', '추출할 웹페이지 URL')
  .action(async (url: string) => {
    try {
      console.log(`\n=== Design Extractor ===`);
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

    } catch (error) {
      console.error('\n❌ 오류 발생:', (error as Error).message);
      process.exit(1);
    }
  });

// 에러가 발생하면 도움말 표시
program.exitOverride();

program.parse(process.argv);
