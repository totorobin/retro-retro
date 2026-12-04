import { chromium, type Browser } from 'playwright';
import { HEADLESS } from '../helpers/config';

let browser: Browser | null = null;

export async function launchBrowser(): Promise<void> {
  browser ??= await chromium.launch({ headless: HEADLESS });
}

export function getBrowser(): Browser {
  if (!browser) throw new Error('Navigateur non lancé');
  return browser;
}

export async function closeBrowser(): Promise<void> {
  await browser?.close();
  browser = null;
}
