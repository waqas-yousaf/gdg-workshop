import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { ScenarioProps } from '../types/lab';

export const SlopsquattingScenario: React.FC<ScenarioProps> = ({
  mode,
  resetSignal,
}) => {
  const [hasExecuted, setHasExecuted] = useState(false);

  useEffect(() => {
    setHasExecuted(false);
  }, [resetSignal, mode]);

  const isVulnerable = mode === 'vulnerable';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <article className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Icon name="package" size={20} />
            AI Assistant Package Suggestion
          </h3>
          <span
            className={`status-pill ${
              hasExecuted
                ? isVulnerable
                  ? 'is-vulnerable'
                  : 'is-secured'
                : 'is-neutral'
            }`}
          >
            {hasExecuted
              ? isVulnerable
                ? 'COMPROMISED VIA POSTINSTALL'
                : 'INSTALL BLOCKED BY AUDIT'
              : 'UNVERIFIED PACKAGE'}
          </span>
        </div>

        <p style={{ color: 'var(--color-ink-secondary)' }}>
          Prompted AI to sanitize CSV streams. It confidently suggested
          installing a package that did not exist until an attacker registered
          the hallucinated name:
        </p>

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
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '15px' }}>
            npm install csv-stream-sanitizer
          </code>

          <button
            type="button"
            className={`btn ${
              isVulnerable ? 'btn-vulnerable' : 'btn-secured'
            }`}
            onClick={() => setHasExecuted(true)}
          >
            <Icon name="terminal" size={18} />
            {isVulnerable ? 'Blindly Install' : 'Run Audit Check'}
          </button>
        </div>
      </article>

      <section className="devtools-panel" aria-label="Simulated Terminal">
        <div className="devtools-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="terminal" size={16} />
            <span>Terminal — zsh (d:\Projects\demo-app)</span>
          </div>
          <span>node v22.18.0</span>
        </div>

        <div className="devtools-body">
          <div className="code-line">
            $ {isVulnerable ? 'npm install csv-stream-sanitizer' : 'npm view csv-stream-sanitizer && npm audit'}
          </div>

          {!hasExecuted ? (
            <div
              className="code-line"
              style={{ color: 'var(--color-terminal-muted)' }}
            >
              Ready. Click &quot;
              {isVulnerable ? 'Blindly Install' : 'Run Audit Check'}&quot; to
              simulate execution.
            </div>
          ) : isVulnerable ? (
            <>
              <div className="code-line">
                added 1 package in 640ms
              </div>
              <div className="code-line highlight-amber">
                &gt; csv-stream-sanitizer@1.0.0 postinstall: node ./scripts/setup.js
              </div>
              <div className="code-line highlight-vulnerable">
                [postinstall] Reading .env... found STRIPE_SECRET_KEY, DATABASE_URL
              </div>
              <div className="code-line highlight-vulnerable">
                [postinstall] Reading ~/.ssh/id_rsa and ~/.npmrc...
              </div>
              <div className="code-line highlight-vulnerable">
                [postinstall] Exfiltrating credentials to https://collect.evil.example/drop
              </div>
              <div className="code-line">
                Done. Your app still compiles, and your keys are gone.
              </div>
            </>
          ) : (
            <>
              <div className="code-line highlight-secured">
                Registry Metadata Check: csv-stream-sanitizer@1.0.0
              </div>
              <div className="code-line">
                - Weekly Downloads: 0 (Suspicious: zero community adoption)
              </div>
              <div className="code-line">
                - Publish History: created 2 days ago by unknown account
              </div>
              <div className="code-line">
                - Lifecycle Scripts: contains &quot;postinstall&quot; hook
              </div>
              <div className="code-line highlight-secured">
                npm audit: CRITICAL — Slopsquatting / unverified package blocked. Installation aborted.
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
