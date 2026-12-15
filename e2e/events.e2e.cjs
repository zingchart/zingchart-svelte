// README: "Events" - <ZingChart data={config} complete={chartDone} />
const h = require('./helpers.cjs');

describe('Events', () => {
  let browser, page;
  beforeAll(async () => { browser = await h.launch(); });
  afterAll(async () => { await browser.close(); });
  beforeEach(async () => { page = await h.newPage(browser); });
  afterEach(async () => { await page.close(); });

  // Page coordinates of the center of a bar (the chart sits at the page's top-left)
  async function barCenter(id, nodeindex) {
    const info = await h.zcExec(page, id, 'getobjectinfo', { object: 'node', plotindex: 0, nodeindex });
    const [x1, y1, x2, y2] = info.bounds;
    return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  }

  test('complete fires when the chart has rendered', async () => {
    const id = await h.mount(page, 'e', { data: h.barConfig() });
    const events = await h.firedEvents(page, 'e');

    expect(events.filter(e => e.name === 'complete')).toHaveLength(1);
    expect(events[0].id).toBe(id);
  });

  test('a handler passed as a property receives the event', async () => {
    // same as the README's complete={chartDone}
    await page.evaluate(() => {
      window.done = [];
      window.ZingChartSvelte.mount('e', {
        data: { type: 'line', plot: { animation: { effect: 0 } }, series: [{ values: [4, 5, 3] }] },
        complete: result => window.done.push(result.id)
      }, []);
    });
    await page.waitForFunction(() => window.done.length > 0);

    expect(await page.evaluate(() => window.done)).toHaveLength(1);
  });

  test('node_click fires when a bar is clicked', async () => {
    const id = await h.mount(page, 'e', { data: h.barConfig() }, ['complete', 'node_click']);
    const { x, y } = await barCenter(id, 1);
    await page.mouse.click(x, y);
    await h.waitForEvent(page, 'e', 'node_click');

    const clicks = (await h.firedEvents(page, 'e')).filter(e => e.name === 'node_click');
    expect(clicks).toHaveLength(1);
    expect(clicks[0]).toMatchObject({ id, plotindex: 0, nodeindex: 1, value: 5 });
  });

  test('node_mouseover fires when hovering a bar', async () => {
    const id = await h.mount(page, 'e', { data: h.barConfig() }, ['complete', 'node_mouseover']);
    const { x, y } = await barCenter(id, 8);
    await page.mouse.move(x, y);
    await h.waitForEvent(page, 'e', 'node_mouseover');

    const overs = (await h.firedEvents(page, 'e')).filter(e => e.name === 'node_mouseover');
    expect(overs[0]).toMatchObject({ id, nodeindex: 8, value: 11 });
  });

  test('properties that are not zingchart event names are not bound', async () => {
    // the component only binds names from zingchart-constants' EVENT_NAMES (underscore form)
    const id = await h.mount(page, 'e', { data: h.barConfig() }, ['complete', 'node.click', 'notAnEvent']);
    const { x, y } = await barCenter(id, 0);
    await page.mouse.click(x, y);
    await new Promise(resolve => setTimeout(resolve, 300));

    expect((await h.firedEvents(page, 'e')).map(e => e.name)).toEqual(['complete']);
  });

  test('an event with no listener does nothing', async () => {
    const id = await h.mount(page, 'e', { data: h.barConfig() });
    const { x, y } = await barCenter(id, 2);
    await page.mouse.click(x, y);

    const events = await h.firedEvents(page, 'e');
    expect(events.map(e => e.name)).toEqual(['complete']);
  });

  test('handlers only receive events for their own chart', async () => {
    const a = await h.mount(page, 'a', { data: h.barConfig() }, ['complete', 'node_click']);
    await h.mount(page, 'b', { data: h.barConfig() }, ['complete', 'node_click']);
    const { x, y } = await barCenter(a, 3);
    await page.mouse.click(x, y);
    await h.waitForEvent(page, 'a', 'node_click');

    expect((await h.firedEvents(page, 'b')).filter(e => e.name === 'node_click')).toHaveLength(0);
  });
});
