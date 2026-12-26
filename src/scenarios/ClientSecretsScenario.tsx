import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { ScenarioProps } from '../types/lab';

export const ClientSecretsScenario: React.FC<ScenarioProps> = ({
  mode,
  resetSignal,
}) => {
  const [hasRun, setHasRun] = useState(false);
  const [activeTab, setActiveTab] = useState<'network' | 'sources'>('network');

  const leakedApiKey =
    import.meta.env.VITE_GEMINI_API_KEY ?? 'MISSING_VITE_GEMINI_API_KEY';
  const serverOnlyKeyInClient = String(import.meta.env.GEMINI_API_KEY);

  useEffect(() => {
    setHasRun(false);
    setActiveTab('network');
  }, [resetSignal, mode]);

  const isVulnerable = mode === 'vulnerable';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <article className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Icon name="document" size={20} />
            AI Document Summarizer
          </h3>
          <span
            className={`status-pill ${
              hasRun
                ? isVulnerable
                  ? 'is-vulnerable'
                  : 'is-secured'
                : 'is-neutral'
            }`}
          >
            {hasRun
              ? isVulnerable
                ? 'SECRET EXPOSED IN CLIENT'
                : 'SECRET ISOLATED ON SERVER'
              : 'READY (DOC #42)'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            padding: '16px',
            backgroundColor: 'var(--color-paper)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div>
            <div style={{ fontWeight: 700 }}>Q4_Architecture_Notes.pdf</div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '14px',
                color: 'var(--color-ink-muted)',
              }}
            >
              documentId: 42 · 1,840 tokens
            </div>
          </div>

          <button
            type="button"
            className={`btn ${
              isVulnerable ? 'btn-vulnerable' : 'btn-secured'
            }`}
            onClick={() => setHasRun(true)}
          >
            <Icon name="bolt" size={18} />
            Summarize
          </button>
        </div>

        {hasRun && (
          <div
            className={`alert-banner ${
              isVulnerable ? 'is-vulnerable' : 'is-secured'
            }`}
            role="status"
          >
            <Icon
              name={isVulnerable ? 'warning' : 'check-circle'}
              size={20}
            />
            <div>
              <strong>
                {isVulnerable
                  ? 'Summary generated — but your API key is now public.'
                  : 'Summary generated safely via server-side proxy.'}
              </strong>
              <p style={{ marginTop: '4px', fontSize: '15px' }}>
                {isVulnerable
                  ? `Any visitor can open DevTools → Network or Sources and copy VITE_GEMINI_API_KEY=${leakedApiKey}.`
                  : 'Browser only sent { documentId: 42 } with an HttpOnly session cookie. The server attached the secret key.'}
              </p>
            </div>
          </div>
        )}
      </article>

      <section className="devtools-panel" aria-label="Browser DevTools">
        <div className="devtools-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="terminal" size={16} />
            <span>Browser DevTools</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'network'}
              onClick={() => setActiveTab('network')}
              style={{
                background:
                  activeTab === 'network'
                    ? 'var(--color-terminal-border)'
                    : 'transparent',
                color:
                  activeTab === 'network'
                    ? 'var(--color-terminal-ink)'
                    : 'var(--color-terminal-muted)',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 10px',
                fontSize: '13px',
              }}
            >
              Network
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sources'}
              onClick={() => setActiveTab('sources')}
              style={{
                background:
                  activeTab === 'sources'
                    ? 'var(--color-terminal-border)'
                    : 'transparent',
                color:
                  activeTab === 'sources'
                    ? 'var(--color-terminal-ink)'
                    : 'var(--color-terminal-muted)',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 10px',
                fontSize: '13px',
              }}
            >
              Sources (bundle.js)
            </button>
          </div>
        </div>

        <div className="devtools-body">
          {activeTab === 'network' ? (
            hasRun ? (
              isVulnerable ? (
                <>
                  <div className="code-line">
                    Status: <span className="highlight-amber">200 OK</span> ·
                    Initiator: app.bundle.js:142
                  </div>
                  <div className="code-line highlight-vulnerable">
                    POST
                    {` https://generativelanguage.demo.local/v1/summarize?VITE_GEMINI_API_KEY=${leakedApiKey}`}
                  </div>
                  <div className="code-line">
                    Payload: {`{ "documentId": 42 }`}
                  </div>
                  <div className="code-line highlight-vulnerable">
                    Warning: Secret &quot;{leakedApiKey}&quot; visible in
                    browser Network request URL.
                  </div>
                </>
              ) : (
                <>
                  <div className="code-line">
                    Status: <span className="highlight-secured">200 OK</span> ·
                    Initiator: api-client.js:18
                  </div>
                  <div className="code-line highlight-secured">
                    POST /api/summarize (Same-Origin Server Proxy)
                  </div>
                  <div className="code-line">
                    Request Headers: Cookie: sid=sess_ali_91f2; HttpOnly;
                    SameSite=Lax
                  </div>
                  <div className="code-line">
                    Payload: {`{ "documentId": 42 }`}
                  </div>
                  <div className="code-line highlight-secured">
                    Verified: No API keys present in client headers, URL, or
                    payload.
                  </div>
                </>
              )
            ) : (
              <div
                className="code-line"
                style={{ color: 'var(--color-terminal-muted)' }}
              >
                Waiting for request... Click "Summarize" above to inspect
                network traffic.
              </div>
            )
          ) : isVulnerable ? (
            <>
              <div
                className="code-line"
                style={{ color: 'var(--color-terminal-muted)' }}
              >
                // dist/assets/index-8a3f1c.js (publicly served to every user)
              </div>
              <div className="code-line highlight-vulnerable">
                const GEMINI_KEY = &quot;{leakedApiKey}&quot;; // inlined by
                Vite from .env (VITE_GEMINI_API_KEY)
              </div>
              <div className="code-line">
                fetch(`https://generativelanguage.demo.local/v1/summarize?key=$&#123;GEMINI_KEY&#125;`);
              </div>
            </>
          ) : (
            <>
              <div
                className="code-line"
                style={{ color: 'var(--color-terminal-muted)' }}
              >
                // dist/assets/index-4b92e0.js (publicly served to every user)
              </div>
              <div className="code-line highlight-secured">
                // No VITE_ secrets bundled. import.meta.env.GEMINI_API_KEY =&gt;{' '}
                {serverOnlyKeyInClient}
              </div>
              <div className="code-line">
                {`fetch('/api/summarize', { method: 'POST', body: JSON.stringify({ documentId: 42 }) });`}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
