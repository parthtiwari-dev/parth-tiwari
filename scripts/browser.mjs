// One way to start the browser for every check: the real graphics card, no sound.
import { chromium } from 'playwright';

const gpu = process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu'] : ['--enable-gpu'];

export const DESKTOP = { viewport: { width: 1440, height: 810 } };
export const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

export const openBrowser = () =>
  chromium.launch({ args: [...gpu, '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });

/** Reads "--name value" from the command line. */
export function option(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
}
