// README: "Usage" - <ZingChart data={config} />
const h = require('./helpers.cjs');

describe('Usage', () => {
  let browser, page;
  beforeAll(async () => { browser = await h.launch(); });
  afterAll(async () => { await browser.close(); });
  beforeEach(async () => { page = await h.newPage(browser); });
  afterEach(async () => { await page.close(); });

  test('renders the README bar chart from the data property', async () => {
    const id = await h.mount(page, 'usage', { data: h.barConfig() });

    expect(await page.$(`#${id} svg`)).not.toBeNull();
    expect(await h.seriesValues(page, id)).toEqual([4, 5, 3, 4, 5, 3, 5, 4, 11]);
  });

  test('renders a line chart from the data property', async () => {
    const id = await h.mount(page, 'usage', {
      data: { ...h.lineConfig(), series: [{ values: [1, 2, 4, 5, 6] }] }
    });

    expect(await page.$(`#${id} svg`)).not.toBeNull();
    expect(await h.seriesValues(page, id)).toEqual([1, 2, 4, 5, 6]);
  });

  test('the zingchart global is created by the component import', async () => {
    await h.mount(page, 'usage', { data: h.barConfig() });
    const hasGlobal = await page.evaluate(() => typeof window.zingchart.render === 'function');
    expect(hasGlobal).toBe(true);
  });

  test('renders multiple charts on one page', async () => {
    const a = await h.mount(page, 'a', { data: h.barConfig() });
    const b = await h.mount(page, 'b', { data: h.barConfig() });

    expect(a).not.toBe(b);
    expect(await page.$(`#${a} svg`)).not.toBeNull();
    expect(await page.$(`#${b} svg`)).not.toBeNull();
  });

  test('removes the chart when the component is destroyed', async () => {
    const id = await h.mount(page, 'usage', { data: h.barConfig() });
    await page.evaluate(() => window.ZingChartSvelte.instances.usage.$destroy());

    expect(await page.$(`#${id}`)).toBeNull();
    expect(await page.$(`#${id}-svg`)).toBeNull();
  });
});
