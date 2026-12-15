// Jest stand-in for 'zingchart/es6'. The real module is an ES module that
// wraps a large browser bundle and can't be loaded by Jest, so the component
// is tested against this stub instead.
const zingchart = {
  render: jest.fn(),
  exec: jest.fn(),
  bind: jest.fn(),
}

// ZingChart.svelte calls window.zingchart.exec/bind in places
window.zingchart = zingchart

module.exports = { __esModule: true, default: zingchart, ZC: {} }
