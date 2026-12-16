const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const PAGE_URL = 'file://' + path.join(__dirname, 'dist', 'index.html');
const REFERENCES = path.join(__dirname, 'references');
const ACTUAL = path.join(__dirname, 'dist', 'actual');
const DIFF = path.join(__dirname, 'dist', 'diff');

// Chart with animation off so screenshots are deterministic.
const barConfig = () => ({
  type: 'bar',
  plot: { animation: { effect: 0 } },
  series: [{ values: [4, 5, 3, 4, 5, 3, 5, 4, 11] }]
});
const lineConfig = () => ({
  type: 'line',
  plot: { animation: { effect: 0 } }
});

async function launch() {
  // puppeteer >= 25 is ESM-only, so load it with dynamic import
  const { default: puppeteer } = await import('puppeteer');
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
  return browser;
}

async function newPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 600, deviceScaleFactor: 1 });
  page.on('pageerror', err => { throw err; });
  await page.goto(PAGE_URL);
  return page;
}

// Mount a chart in the page; resolves to the chart's DOM id once 'complete' fired.
async function mount(page, name, props = {}, eventNames = ['complete']) {
  const id = await page.evaluate(
    (n, p, e) => window.ZingChartSvelte.mount(n, p, e), name, props, eventNames
  );
  if (eventNames.includes('complete')) await waitForEvent(page, name, 'complete');
  return id;
}

function waitForEvent(page, name, eventName, count = 1) {
  return page.waitForFunction(
    (n, e, c) => window.ZingChartSvelte.events[n].filter(ev => ev.name === e).length >= c,
    {}, name, eventName, count
  );
}

const firedEvents = (page, name) => page.evaluate(n => window.ZingChartSvelte.events[n], name);

// Call a zingchart method directly (the library, not the component).
const zcExec = (page, id, method, args) =>
  page.evaluate((i, m, a) => window.ZingChartSvelte.zingchart.exec(i, m, a), id, method, args);

// Call a method on the component instance, as `bind:this` + `chart.exec()` would.
const componentExec = (page, name, method, args) =>
  page.evaluate((n, m, a) => window.ZingChartSvelte.instances[n].exec(m, a), name, method, args);

const setProps = (page, name, props) =>
  page.evaluate((n, p) => window.ZingChartSvelte.instances[n].$set(p), name, props);

const box = (page, id) =>
  page.$eval('#' + id, el => { const r = el.getBoundingClientRect(); return { width: r.width, height: r.height }; });

const seriesValues = (page, id, plotindex = 0) =>
  zcExec(page, id, 'getseriesvalues', { plotindex });

// Screenshot the chart element and pixel-compare it with a stored reference.
// References are per platform (fonts render differently): <name>.<platform>.png
// Missing references (or UPDATE_SNAPSHOTS=1) are written instead of compared.
async function expectScreenshot(page, id, name) {
  const platform = process.platform === 'darwin' ? 'mac' : process.platform;
  const file = `${name}.${platform}.png`;
  const refPath = path.join(REFERENCES, file);
  fs.mkdirSync(ACTUAL, { recursive: true });
  fs.mkdirSync(DIFF, { recursive: true });

  const actualPath = path.join(ACTUAL, file);
  const element = await page.$('#' + id);
  await element.screenshot({ path: actualPath });

  if (process.env.UPDATE_SNAPSHOTS || !fs.existsSync(refPath)) {
    fs.copyFileSync(actualPath, refPath);
    console.warn(`Wrote reference screenshot ${path.relative(process.cwd(), refPath)}`);
    return { pass: true, written: true };
  }

  const ref = PNG.sync.read(fs.readFileSync(refPath));
  const actual = PNG.sync.read(fs.readFileSync(actualPath));
  const { width, height } = ref;
  if (actual.width !== width || actual.height !== height) {
    return { pass: false, differences: Infinity,
      error: `Image size mismatch: ${width}x${height} vs ${actual.width}x${actual.height}` };
  }
  const diff = new PNG({ width, height });
  const differences = pixelmatch(ref.data, actual.data, diff.data, width, height, {
    threshold: 0.1, diffColor: [255, 82, 82]
  });
  fs.writeFileSync(path.join(DIFF, file), PNG.sync.write(diff));

  // allow up to 0.05% of pixels to differ (same tolerance as export-server)
  const pass = differences / (width * height) <= 0.0005;
  return { pass, differences, diffImage: path.join(DIFF, file) };
}

module.exports = {
  barConfig, lineConfig, launch, newPage, mount, waitForEvent, firedEvents,
  zcExec, componentExec, setProps, box, seriesValues, expectScreenshot
};
