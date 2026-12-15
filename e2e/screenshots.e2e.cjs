// Pixel comparison (pixelmatch) of real charts against stored reference images.
// First run (or UPDATE_SNAPSHOTS=1) writes the references to e2e/references/.
const h = require('./helpers.cjs');

describe('Screenshots', () => {
  let browser, page;
  beforeAll(async () => { browser = await h.launch(); });
  afterAll(async () => { await browser.close(); });
  beforeEach(async () => { page = await h.newPage(browser); });
  afterEach(async () => { await page.close(); });

  async function expectMatch(id, name) {
    const result = await h.expectScreenshot(page, id, name);
    if (!result.pass) {
      throw new Error(`${name}: ${result.error || result.differences + ' pixels differ'} (diff: ${result.diffImage})`);
    }
  }

  const size = { width: '600px', height: '400px' };

  test('bar chart (README usage)', async () => {
    const id = await h.mount(page, 's', { data: h.barConfig(), ...size });
    await expectMatch(id, 'bar');
  });

  test('line chart with the series property', async () => {
    const id = await h.mount(page, 's', {
      data: h.lineConfig(), series: [{ values: [1, 2, 4, 5, 6] }], ...size
    });
    await expectMatch(id, 'line-series');
  });

  test('canvas output', async () => {
    const id = await h.mount(page, 's', { data: h.barConfig(), output: 'canvas', ...size });
    await expectMatch(id, 'bar-canvas');
  });

  test('theme', async () => {
    const id = await h.mount(page, 's', {
      data: h.barConfig(),
      theme: { graph: { plot: { backgroundColor: '#ff0000', backgroundColor2: '#880000' } } },
      ...size
    });
    await expectMatch(id, 'bar-theme');
  });

  test('width as a percentage', async () => {
    const id = await h.mount(page, 's', { data: h.barConfig(), width: '50%', height: '300px' });
    await expectMatch(id, 'bar-half-width');
  });

  test('after exec("addplot")', async () => {
    const id = await h.mount(page, 's', { data: h.barConfig(), ...size });
    await h.componentExec(page, 's', 'addplot', {
      data: { values: [5, 3, 3, 5, 6, 4, 3, 4, 6], backgroundColor: '#ff9900' }
    });
    await page.waitForFunction(i => window.ZingChartSvelte.zingchart.exec(i, 'getseriesvalues', { plotindex: 1 }).length === 9, {}, id);
    await expectMatch(id, 'bar-addplot');
  });

  test('after the data property changes', async () => {
    const id = await h.mount(page, 's', { data: h.barConfig(), ...size });
    await h.setProps(page, 's', {
      data: { type: 'line', plot: { animation: { effect: 0 } }, series: [{ values: [9, 3, 7, 1] }] }
    });
    await page.waitForFunction(i => window.ZingChartSvelte.zingchart.exec(i, 'getseriesvalues', { plotindex: 0 }).length === 4, {}, id);
    await expectMatch(id, 'data-changed');
  });

  test('after the size properties change', async () => {
    const id = await h.mount(page, 's', { data: h.barConfig(), width: '600px', height: '400px' });
    await h.setProps(page, 's', { width: '400px', height: '250px' });
    await page.waitForFunction(i => document.querySelector(`#${i} svg`).getAttribute('width') === '400', {}, id);
    await expectMatch(id, 'bar-resized');
  });
});
