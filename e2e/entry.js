// Browser bundle used by the e2e tests: the real ZingChart Svelte component
// plus the real zingchart library, exposed on window for Puppeteer to drive.
import { createClassComponent } from 'svelte/legacy';
import ZingChart from '../src/ZingChart.svelte';
import zingchart from 'zingchart/es6';

const instances = {};
const events = {};

window.ZingChartSvelte = {
  ZingChart,
  zingchart,
  instances,
  events,

  // Mount a ZingChart component in its own host element.
  // `eventNames` get recorder handlers, so the tests can see what fired.
  mount(name, props = {}, eventNames = ['complete']) {
    const host = document.createElement('div');
    host.id = `host-${name}`;
    document.body.appendChild(host);

    events[name] = [];
    const handlers = {};
    for (const eventName of eventNames) {
      handlers[eventName] = result => {
        // keep only the plain values of the event result (the rest isn't serializable)
        const info = { name: eventName };
        for (const [k, v] of Object.entries(result || {})) {
          if (['string', 'number', 'boolean'].includes(typeof v)) info[k] = v;
        }
        events[name].push(info);
      };
    }

    instances[name] = createClassComponent({ component: ZingChart, target: host, props: { ...props, ...handlers } });
    return host.firstElementChild.id;
  }
};
