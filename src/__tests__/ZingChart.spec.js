import { jest } from '@jest/globals';
import '@testing-library/jest-dom';
import { render } from '@testing-library/svelte';
import zingchart from 'zingchart/es6';
import ZingChart from '../ZingChart.svelte';

const config = {
  type: 'bar',
  series: [{
    values: [4,5,3,4,5,3,5,4,11]
  }]
}

function renderZingChart(props = {}) {
  const { container } = render(ZingChart, { props });
  return container.firstChild;
}

describe('<ZingChart />', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('it renders a container div with an id', () => {
    const container = renderZingChart({ data: config });
    expect(container.tagName).toBe('DIV');
    expect(container.id).toMatch(/^zingchart-svelte-\d+$/);
  });

  test('it calls zingchart.render with the container id and data', () => {
    const container = renderZingChart({ data: config });
    expect(zingchart.render).toHaveBeenCalledTimes(1);
    const arg = zingchart.render.mock.calls[0][0];
    expect(arg.id).toBe(container.id);
    expect(arg.data.type).toBe('bar');
  });

  test('it uses a custom id when provided', () => {
    const container = renderZingChart({ data: config, id: 'my-chart' });
    expect(container.id).toBe('my-chart');
  });

});
