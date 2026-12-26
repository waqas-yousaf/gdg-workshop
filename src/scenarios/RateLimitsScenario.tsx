import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { ScenarioProps } from '../types/lab';

interface RequestLog {
  id: number;
  status: 200 | 429;
  cost: number;
}

export const RateLimitsScenario: React.FC<ScenarioProps> = ({
  mode,
  resetSignal,
}) => {
  const [totalRequests, setTotalRequests] = useState(0);
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [blockedCount, setBlockedCount] = useState(0);
  const [bill, setBill] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimer();
    setTotalRequests(0);
    setAcceptedCount(0);
    setBlockedCount(0);
    setBill(0);
    setIsRunning(false);
    setLogs([]);
    return clearTimer;
  }, [resetSignal, mode]);

  const isVulnerable = mode === 'vulnerable';

  const runBotLoop = () => {
    if (isRunning) return;
    clearTimer();
    setTotalRequests(0);
    setAcceptedCount(0);
    setBlockedCount(0);
    setBill(0);
    setLogs([]);
    setIsRunning(true);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      const nextLogs: RequestLog[] = [];
      for (let i = 1; i <= 100; i += 1) {
        const status: 200 | 429 = isVulnerable || i <= 5 ? 200 : 429;
        nextLogs.push({
          id: i,
          status,
          cost: status === 200 ? (isVulnerable ? 0.482 : 0.01) : 0,
        });
      }
      setTotalRequests(100);
      setAcceptedCount(isVulnerable ? 100 : 5);
      setBlockedCount(isVulnerable ? 0 : 95);
      setBill(isVulnerable ? 48.2 : 0.05);
      setLogs(nextLogs.slice(-8));
      setIsRunning(false);
      return;
    }

    let step = 0;
    const batchSize = 5;
    // 20 ticks * 90ms = 1.8s (~2 seconds)
    timerRef.current = window.setInterval(() => {
      const start = step * batchSize + 1;
      const end = Math.min(start + batchSize - 1, 100);
      step += 1;

      const batchLogs: RequestLog[] = [];
      let batchAccepted = 0;
      let batchBlocked = 0;
      let batchCost = 0;

      for (let i = start; i <= end; i += 1) {
        const status: 200 | 429 = isVulnerable || i <= 5 ? 200 : 429;
        if (status === 200) {
          batchAccepted += 1;
          batchCost += isVulnerable ? 0.482 : 0.01;
        } else {
          batchBlocked += 1;
        }
        batchLogs.push({
          id: i,
          status,
          cost: status === 200 ? (isVulnerable ? 0.482 : 0.01) : 0,
        });
      }

      setTotalRequests(end);
      setAcceptedCount((prev) => prev + batchAccepted);
      setBlockedCount((prev) => prev + batchBlocked);
      setBill((prev) => Number((prev + batchCost).toFixed(2)));
      setLogs((prev) => [...prev, ...batchLogs].slice(-8));

      if (end >= 100) {
        clearTimer();
        setIsRunning(false);
      }
    }, 90);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <article className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Icon name="bolt" size={20} />
            POST /api/ai-summarize
          </h3>
          <button
            type="button"
            className={`btn ${
              isVulnerable ? 'btn-vulnerable' : 'btn-secured'
            }`}
            onClick={runBotLoop}
            disabled={isRunning}
          >
            <Icon name="bolt" size={18} />
            {isRunning ? 'Simulating 100 Requests...' : 'Simulate Bot Loop (100 req)'}
          </button>
        </div>

        <div className="metric-grid">
          <div className="metric-box">
            <span className="metric-label">Requests Fired</span>
            <span className="metric-value">{totalRequests} / 100</span>
          </div>
          <div className="metric-box">
            <span className="metric-label">200 OK vs 429 Blocked</span>
            <span
              className={`metric-value ${
                totalRequests > 0
                  ? isVulnerable
                    ? 'is-vulnerable'
                    : 'is-secured'
                  : ''
              }`}
            >
              {acceptedCount} / {blockedCount}
            </span>
          </div>
          <div className="metric-box">
            <span className="metric-label">Simulated API Bill</span>
            <span
              className={`metric-value ${
                totalRequests > 0
                  ? isVulnerable
                    ? 'is-vulnerable'
                    : 'is-secured'
                  : ''
              }`}
            >
              ${bill.toFixed(2)}
            </span>
          </div>
        </div>

        {totalRequests === 100 && (
          <div
            className={`alert-banner ${
              isVulnerable ? 'is-vulnerable' : 'is-secured'
            }`}
            role="status"
          >
            <Icon
              name={isVulnerable ? 'warning' : 'shield-check'}
              size={22}
            />
            <div>
              <strong>
                {isVulnerable
                  ? 'Wallet Drain: 100 unthrottled requests cost $48.20 in 2 seconds.'
                  : 'Rate Limit Enforced: Requests 1–5 succeeded ($0.05), 6–100 returned 429.'}
              </strong>
            </div>
          </div>
        )}
      </article>

      <section className="devtools-panel" aria-label="Request Stream Log">
        <div className="devtools-header">
          <span>Server Access Log (Latest Requests)</span>
          <span>
            {isVulnerable
              ? 'Rate Limit: NONE'
              : 'Rate Limit: 5 req / min per IP'}
          </span>
        </div>
        <div className="devtools-body">
          {logs.length === 0 ? (
            <div
              className="code-line"
              style={{ color: 'var(--color-terminal-muted)' }}
            >
              Click &quot;Simulate Bot Loop (100 req)&quot; to watch the
              endpoint respond.
            </div>
          ) : (
            logs.map((entry) => (
              <div
                key={entry.id}
                className={`code-line ${
                  entry.status === 200
                    ? isVulnerable
                      ? 'highlight-vulnerable'
                      : 'highlight-secured'
                    : 'highlight-secured'
                }`}
              >
                req #{String(entry.id).padStart(3, '0')} · POST /api/ai-summarize
                → {entry.status === 200 ? '200 OK' : '429 Too Many Requests'} (
                {entry.status === 200
                  ? `+$${entry.cost.toFixed(2)}`
                  : '$0.00 — blocked'}
                )
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
