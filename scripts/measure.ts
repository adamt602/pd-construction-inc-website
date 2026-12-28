/**
 * Lighthouse under real (not simulated) network throttling.
 *
 *   npm run measure -- [url] [--desktop]
 *
 * Mobile uses Lighthouse's slow-4G phone profile; --desktop a 10 Mbit/s cable line.
 * Defaults to the live site.
 */
import { parseArgs } from 'node:util';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig, type Config } from 'lighthouse';
import { site } from '../src/config/site';

const CABLE = {
  rttMs: 40,
  throughputKbps: 10_240,
  requestLatencyMs: 40,
  downloadThroughputKbps: 10_240,
  uploadThroughputKbps: 10_240,
  cpuSlowdownMultiplier: 1,
};

const { values, positionals } = parseArgs({
  options: { desktop: { type: 'boolean', default: false } },
  allowPositionals: true,
});
const url = positionals[0] ?? site.url;
const config: Config = values.desktop
  ? {
      ...desktopConfig,
      settings: { ...desktopConfig.settings, throttlingMethod: 'devtools', throttling: CABLE },
    }
  : { extends: 'lighthouse:default', settings: { throttlingMethod: 'devtools' } };

const chrome = await launch({ chromeFlags: ['--headless=new'] });
try {
  const result = await lighthouse(url, { port: chrome.port }, config);
  if (!result) throw new Error('Lighthouse returned no result');
  const { audits, categories, runtimeError } = result.lhr;
  if (runtimeError) throw new Error(runtimeError.message);

  const details = audits['network-requests']?.details;
  if (details?.type !== 'table') throw new Error('Lighthouse recorded no requests');
  const requests = details.items as unknown as Request[];
  const kilobytes = (type?: string) =>
    Math.round(
      requests
        .filter((request) => !type || request.resourceType === type)
        .reduce((total, { transferSize }) => total + transferSize, 0) / 1024,
    );
  console.log(`${url} (${values.desktop ? 'desktop' : 'mobile'})`);
  console.table(
    Object.fromEntries(
      Object.values(categories).map(({ title, score }) => [title, Math.round((score ?? 0) * 100)]),
    ),
  );
  console.table({
    'First Contentful Paint': audits['first-contentful-paint']?.displayValue,
    'Largest Contentful Paint': audits['largest-contentful-paint']?.displayValue,
    'Cumulative Layout Shift': audits['cumulative-layout-shift']?.displayValue,
    'Total Blocking Time': audits['total-blocking-time']?.displayValue,
    Requests: requests.length,
    'Transferred KB': kilobytes(),
    '  images': kilobytes('Image'),
    '  scripts': kilobytes('Script'),
    '  styles': kilobytes('Stylesheet'),
    '  fonts': kilobytes('Font'),
  });
} finally {
  chrome.kill();
}

interface Request {
  resourceType: string;
  transferSize: number;
}
