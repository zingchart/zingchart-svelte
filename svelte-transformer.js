// svelte-jester 5 exposes a sync `process` that throws for Svelte 4+, and
// Jest 30.5+ prefers `process` over `processAsync` when both exist. Expose
// only the async path so Jest uses it for ESM.
import transformer from 'svelte-jester';

export default {
  processAsync: transformer.processAsync,
  getCacheKey: transformer.getCacheKey,
  canInstrument: false
};
