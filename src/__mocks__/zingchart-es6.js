// Jest stand-in for 'zingchart/es6'. The real module is an ES module that
// wraps a large browser bundle and can't be loaded by Jest, so the component
// is tested against this stub instead.
import { jest } from '@jest/globals';

const zingchart = {
  render: jest.fn(),
  exec: jest.fn(),
  bind: jest.fn(),
};

// ZingChart.svelte calls window.zingchart.exec/bind in places
window.zingchart = zingchart;

export default zingchart;
export const ZC = {};
