import puppeteer, { Browser, Page } from "puppeteer";
import * as readline from "readline";
import { ExtractedData } from "../types";
import { CONFIG } from "../config";

/**
 * 웹페이지에서 HTML과 CSS를 추출합니다.
 * @param url 추출할 웹페이지 URL
 * @returns 추출된 데이터
 */
export async function extract(url: string): Promise<ExtractedData> {
  let browser: Browser | null = null;

  try {
    // 1. 브라우저 시작
    browser = await puppeteer.launch({
      headless: CONFIG.BROWSER.HEADLESS,
      defaultViewport: CONFIG.BROWSER.VIEWPORT,
    });

    // 2. 새 페이지 생성 및 이동
    const page = await browser.newPage();
    await page.goto(url);

    // 3. 사용자 입력 대기 (테스트 모드에서는 스킵)
    if (!CONFIG.TEST.SKIP_WAIT_FOR_ENTER) {
      await waitForEnter();
    }

    // 4. HTML 추출
    const html = await page.content();

    // 5. CSS 추출
    const css = await extractComputedStyles(page);

    // 6. 결과 반환
    return {
      url,
      html,
      css,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    throw new Error(`페이지 추출 실패: ${(error as Error).message}`);
  } finally {
    // 7. 브라우저 종료
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * 사용자가 Enter 키를 누를 때까지 대기합니다.
 */
export async function waitForEnter(): Promise<void> {
  console.log("\n준비되면 Enter를 눌러주세요...");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question("", () => {
      rl.close();
      resolve();
    });
  });
}

/**
 * 페이지에서 모든 스타일(style 태그)을 추출합니다.
 * @param page Puppeteer 페이지 객체
 * @returns 추출된 CSS 문자열
 */
export async function extractComputedStyles(page: Page): Promise<string> {
  return page.evaluate(() => {
    const styles: string[] = [];

    // 모든 <style> 태그 수집
    document.querySelectorAll("style").forEach((styleElement) => {
      if (styleElement.textContent) {
        styles.push(styleElement.textContent);
      }
    });

    // 인라인 스타일도 수집 (향후 확장)
    // document.querySelectorAll('[style]').forEach(...)

    return styles.join("\n\n");
  });
}
