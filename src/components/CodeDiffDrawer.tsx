import React from 'react';
import { Icon } from './Icon';

interface CodeDiffDrawerProps {
  vulnerableCode: string;
  securedCode: string;
}

export const CodeDiffDrawer: React.FC<CodeDiffDrawerProps> = ({
  vulnerableCode,
  securedCode,
}) => {
  return (
    <details className="diff-drawer">
      <summary className="diff-summary">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Icon name="code" size={18} />
          Code Diff: Vulnerable vs. Secured
        </span>
        <Icon name="chevron-down" size={18} />
      </summary>
      <div className="diff-grid">
        <section className="diff-pane" aria-label="Vulnerable code snippet">
          <span className="diff-pane-label is-vulnerable">
            Vulnerable Implementation
          </span>
          <pre className="diff-code">
            <code>{vulnerableCode}</code>
          </pre>
        </section>
        <section className="diff-pane" aria-label="Secured code snippet">
          <span className="diff-pane-label is-secured">
            Secured Implementation
          </span>
          <pre className="diff-code">
            <code>{securedCode}</code>
          </pre>
        </section>
      </div>
    </details>
  );
};
