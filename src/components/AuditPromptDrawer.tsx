import React, { useEffect, useState } from 'react';
import { Icon } from './Icon';

interface AuditPromptDrawerProps {
  prompt: string;
  scenarioKey: string;
}

export const AuditPromptDrawer: React.FC<AuditPromptDrawerProps> = ({
  prompt,
  scenarioKey,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [scenarioKey]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <details className="diff-drawer">
      <summary className="diff-summary">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Icon name="document" size={18} />
          GEMINI.md / AI Instructions: Audit &amp; Fix Prompt
        </span>
        <Icon name="chevron-down" size={18} />
      </summary>
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontSize: '14px',
              color: 'var(--color-ink-secondary)',
            }}
          >
            Add this rule to your project&apos;s <code>GEMINI.md</code> or
            paste it into your AI coding assistant to audit &amp; fix this
            pattern:
          </span>
          <button type="button" className="btn" onClick={handleCopy}>
            <Icon name={copied ? 'check-circle' : 'code'} size={16} />
            {copied ? 'Copied Prompt' : 'Copy GEMINI.md Rule'}
          </button>
        </div>

        <pre
          className="diff-code"
          style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
        >
          <code>{prompt}</code>
        </pre>
      </div>
    </details>
  );
};
