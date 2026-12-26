import React from 'react';
import { SecurityMode } from '../types/lab';
import { Icon } from './Icon';

interface HeaderBarProps {
  mode: SecurityMode;
  onModeChange: (mode: SecurityMode) => void;
  onReset: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  mode,
  onModeChange,
  onReset,
}) => {
  return (
    <header className="top-header">
      <div className="brand-block">
        <span className="brand-kicker">LIVE SECURITY LAB</span>
        <h1 className="brand-title">The Illusion of Done</h1>
      </div>

      <div className="header-controls">
        <div
          className="mode-toggle"
          role="group"
          aria-label="Security execution mode"
        >
          <button
            type="button"
            className={`mode-btn ${
              mode === 'vulnerable' ? 'is-active-vulnerable' : ''
            }`}
            aria-pressed={mode === 'vulnerable'}
            onClick={() => onModeChange('vulnerable')}
          >
            <Icon name="shield-alert" size={16} />
            VULNERABLE MODE
          </button>
          <button
            type="button"
            className={`mode-btn ${
              mode === 'secured' ? 'is-active-secured' : ''
            }`}
            aria-pressed={mode === 'secured'}
            onClick={() => onModeChange('secured')}
          >
            <Icon name="shield-check" size={16} />
            SECURED MODE
          </button>
        </div>

        <button
          type="button"
          className="btn"
          onClick={onReset}
          title="Reset current scenario state"
        >
          <Icon name="refresh" size={16} />
          Reset Demo
        </button>
      </div>
    </header>
  );
};
