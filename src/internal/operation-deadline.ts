import { performance } from 'node:perf_hooks';

const maximumTimerDelay = 0x7fffffff;

/** Node timers clamp larger delays to 1 ms; Auto connections can use twice the configured budget. */
export function scheduleOperationDeadline(callback: () => void, timeout: number): () => void {
  const expiresAt = timeout > maximumTimerDelay ? performance.now() + timeout : undefined;
  let canceled = false;
  let timer: ReturnType<typeof setTimeout>;
  const elapsed = () => {
    if (canceled) return;
    if (expiresAt !== undefined) {
      const remaining = expiresAt - performance.now();
      if (remaining > 0) {
        timer = setTimeout(elapsed, Math.min(maximumTimerDelay, Math.ceil(remaining)));
        return;
      }
    }
    canceled = true;
    callback();
  };
  timer = setTimeout(elapsed, Math.min(timeout, maximumTimerDelay));
  return () => { canceled = true; clearTimeout(timer); };
}
