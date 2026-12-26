import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { ScenarioProps } from '../types/lab';

interface RequestLog {
  id: number;
  status: 200 | 429;
  cost: number;
}

const TOTAL_REQUESTS = 40;
const BATCH_SIZE = 4;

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
  const abortControllerRef = useRef<AbortController | null>(null);

  const abortActiveRun = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  useEffect(() => {
    abortActiveRun();
    setTotalRequests(0);
    setAcceptedCount(0);
    setBlockedCount(0);
    setBill(0);
    setIsRunning(false);
    setLogs([]);
    return abortActiveRun;
  }, [resetSignal, mode]);

  const isVulnerable = mode === 'vulnerable';

  const sendSingleRequest = async (
    id: number,
    runId: string,
    signal: AbortSignal
  ): Promise<RequestLog> => {
    const response = await fetch(`/api/ai-summarize?mode=${mode}`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-demo-run-id': runId,
      },
      body: JSON.stringify({
        requestId: id,
        text: 'Summarize Q4 security architecture notes.',
      }),
    });

    const status: 200 | 429 = response.status === 429 ? 429 : 200;
    const cost = status === 200 ? (isVulnerable ? 0.482 : 0.01) : 0;
    return { id, status, cost };
  };

  const runBotLoop = async () => {
    if (isRunning) return;
    abortActiveRun();

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const runId = `${mode}-${Date.now()}`;

    setTotalRequests(0);
    setAcceptedCount(0);
    setBlockedCount(0);
    setBill(0);
    setLogs([]);
    setIsRunning(true);

    try {
      for (let start = 1; start <= TOTAL_REQUESTS; start += BATCH_SIZE) {
        const end = Math.min(start + BATCH_SIZE - 1, TOTAL_REQUESTS);
        const batchPromises: Promise<RequestLog>[] = [];
        for (let id = start; id <= end; id += 1) {
          batchPromises.push(sendSingleRequest(id, runId, controller.signal));
        }

        const batchLogs = await Promise.all(batchPromises);
        if (controller.signal.aborted) return;

        let batchAccepted = 0;
        let batchBlocked = 0;
        let batchCost = 0;

        for (const entry of batchLogs) {
          if (entry.status === 200) {
            batchAccepted += 1;
            batchCost += entry.cost;
          } else {
            batchBlocked += 1;
          }
        }

        setTotalRequests(end);
        setAcceptedCount((prev) => prev + batchAccepted);
        setBlockedCount((prev) => prev + batchBlocked);
        setBill((prev) => Number((prev + batchCost).toFixed(2)));
        setLogs((prev) => [...prev, ...batchLogs].slice(-8));
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsRunning(false);
      }
    }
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
            {isRunning
              ? `Running ${TOTAL_REQUESTS} Requests...`
              : `Simulate Bot Loop (${TOTAL_REQUESTS} req)`}
          </button>
        </div>

        <div className="metric-grid">
          <div className="metric-box">
            <span className="metric-label">Requests Fired</span>
            <span className="metric-value">
              {totalRequests} / {TOTAL_REQUESTS}
            </span>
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

        {totalRequests === TOTAL_REQUESTS && (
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
                  ? `Wallet Drain: ${TOTAL_REQUESTS} unthrottled requests cost $${bill.toFixed(2)}.`
                  : `Rate Limit Enforced: Requests 1–5 succeeded ($0.05), 6–${TOTAL_REQUESTS} returned 429.`}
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
              Click &quot;Simulate Bot Loop ({TOTAL_REQUESTS} req)&quot; to
              watch the endpoint respond.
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
