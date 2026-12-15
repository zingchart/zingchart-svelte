// README: "Methods" - chart.exec('addplot', {...}) via a reference to the component
const h = require('./helpers.cjs');

describe('Methods', () => {
  let browser, page;
  beforeAll(async () => { browser = await h.launch(); });
  afterAll(async () => { await browser.close(); });
  beforeEach(async () => { page = await h.newPage(browser); });
  afterEach(async () => { await page.close(); });

  test('exec("addplot") adds a series, as in the README example', async () => {
    const id = await h.mount(page, 'm', { data: h.barConfig() });
    await h.componentExec(page, 'm', 'addplot', { data: { values: [5, 3, 3, 5, 6, 4, 3, 4, 6] } });

    expect(await h.seriesValues(page, id, 0)).toEqual([4, 5, 3, 4, 5, 3, 5, 4, 11]);
    expect(await h.seriesValues(page, id, 1)).toEqual([5, 3, 3, 5, 6, 4, 3, 4, 6]);
  });

  test('exec inserts the chart id and returns the method result', async () => {
    await h.mount(page, 'm', { data: h.barConfig() });
    const values = await h.componentExec(page, 'm', 'getseriesvalues', { plotindex: 0 });
    expect(values).toEqual([4, 5, 3, 4, 5, 3, 5, 4, 11]);
  });

  test('exec only affects its own chart', async () => {
    const a = await h.mount(page, 'a', { data: h.barConfig() });
    const b = await h.mount(page, 'b', { data: h.barConfig() });
    await h.componentExec(page, 'a', 'addplot', { data: { values: [1, 1, 1] } });

    expect(await h.seriesValues(page, a, 1)).toEqual([1, 1, 1]);
    expect(await h.seriesValues(page, b, 1)).toEqual([]);
  });

  test('exec("modify") updates the rendered chart', async () => {
    const id = await h.mount(page, 'm', { data: h.barConfig() });
    await h.componentExec(page, 'm', 'modify', { data: { title: { text: 'Hello Svelte' } } });

    await page.waitForFunction(i => document.getElementById(i).textContent.includes('Hello Svelte'), {}, id);
  });

  test('exec("removeplot") removes a series', async () => {
    const id = await h.mount(page, 'm', { data: h.barConfig() });
    await h.componentExec(page, 'm', 'addplot', { data: { values: [1, 2, 3] } });
    await h.componentExec(page, 'm', 'removeplot', { plotindex: 0 });

    expect(await h.seriesValues(page, id, 0)).toEqual([1, 2, 3]);
  });

  test('exec("setdata") replaces the chart data', async () => {
    const id = await h.mount(page, 'm', { data: h.barConfig() });
    await h.componentExec(page, 'm', 'setdata', {
      data: { type: 'line', plot: { animation: { effect: 0 } }, series: [{ values: [2, 4, 6] }] }
    });

    await page.waitForFunction(
      i => window.ZingChartSvelte.zingchart.exec(i, 'getseriesvalues', { plotindex: 0 }).length === 3, {}, id
    );
    expect(await h.seriesValues(page, id)).toEqual([2, 4, 6]);
  });

  test('exec("destroy") removes the chart', async () => {
    const id = await h.mount(page, 'm', { data: h.barConfig() });
    await h.componentExec(page, 'm', 'destroy');

    expect(await page.$(`#${id} svg`)).toBeNull();
  });
});
