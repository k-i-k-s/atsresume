// Ensures a v4 language model honors `options.abortSignal` even when the
// underlying provider implementation drops it.
//
// ai-sdk-ollama <= 4.1.0 never forwards the signal to its HTTP client, so an
// aborted generation would otherwise hang until the network call settles on
// its own. Wrapping doGenerate/doStream in a race against the signal makes
// cancellation take effect immediately for every provider.

function createAbortError() {
  const error = new Error('The operation was aborted.');
  error.name = 'AbortError';
  return error;
}

function raceWithAbort(promise, abortSignal) {
  if (!abortSignal || typeof abortSignal.addEventListener !== 'function') {
    return promise;
  }
  if (abortSignal.aborted) {
    return Promise.reject(createAbortError());
  }
  let onAbort;
  const abortPromise = new Promise((_, reject) => {
    onAbort = () => reject(createAbortError());
  });
  abortSignal.addEventListener('abort', onAbort, { once: true });
  const raced = Promise.race([promise, abortPromise]);
  // Detach the listener as soon as the race settles either way. The losing
  // promise stays handled by Promise.race internally, so no unhandled
  // rejection can escape.
  const cleanup = () => abortSignal.removeEventListener('abort', onAbort);
  raced.then(cleanup, cleanup);
  return raced;
}

export function withAbortSupport(model) {
  return new Proxy(model, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (prop === 'doGenerate' || prop === 'doStream') {
        if (typeof value !== 'function') return value;
        return async (options) =>
          raceWithAbort(value.call(target, options), options?.abortSignal);
      }
      return value;
    },
  });
}
