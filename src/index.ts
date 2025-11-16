#!/usr/bin/env node

import { Command } from 'commander';
import { extractDesign } from './commands/base';
import { extractWithPrompt } from './commands/prompt';

const program = new Command();

program
  .name('pagescan')
  .description('웹페이지에서 디자인 요소를 추출하여 XML로 저장합니다')
  .version('1.0.0');

// 기본 명령어: 디자인 추출
program
  .command('extract', { isDefault: true })
  .description('웹페이지에서 디자인 요소를 추출합니다')
  .argument('<url>', '추출할 웹페이지 URL')
  .action(async (url: string) => {
    try {
      await extractDesign(url);
    } catch (error) {
      console.error('\n❌ 오류 발생:', (error as Error).message);
      process.exit(1);
    }
  });

// prompt 명령어: 디자인 추출 + LLM 프롬프트 클립보드 복사
program
  .command('prompt')
  .description('디자인을 추출하고 LLM 프롬프트를 클립보드에 복사합니다')
  .argument('<url>', '추출할 웹페이지 URL')
  .action(async (url: string) => {
    try {
      await extractWithPrompt(url);
    } catch (error) {
      console.error('\n❌ 오류 발생:', (error as Error).message);
      process.exit(1);
    }
  });

// 에러가 발생하면 도움말 표시
program.exitOverride();

program.parse(process.argv);
