import React, { useState } from 'react';
import { AuditPromptDrawer } from './components/AuditPromptDrawer';
import { CodeDiffDrawer } from './components/CodeDiffDrawer';
import { HeaderBar } from './components/HeaderBar';
import { Sidebar } from './components/Sidebar';
import { SCENARIOS } from './data/scenarios';
import { ClientSecretsScenario } from './scenarios/ClientSecretsScenario';
import { IdorScenario } from './scenarios/IdorScenario';
import { PromptInjectionScenario } from './scenarios/PromptInjectionScenario';
import { RateLimitsScenario } from './scenarios/RateLimitsScenario';
import { SlopsquattingScenario } from './scenarios/SlopsquattingScenario';
import { ScenarioId, SecurityMode } from './types/lab';

export const App: React.FC = () => {
  const [mode, setMode] = useState<SecurityMode>('vulnerable');
  const [activeId, setActiveId] = useState<ScenarioId>('client-secrets');
  const [resetSignal, setResetSignal] = useState(0);

  const activeScenario =
    SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  const renderScenario = () => {
    const props = { mode, resetSignal };
    switch (activeId) {
      case 'client-secrets':
        return <ClientSecretsScenario {...props} />;
      case 'idor':
        return <IdorScenario {...props} />;
      case 'slopsquatting':
        return <SlopsquattingScenario {...props} />;
      case 'prompt-injection':
        return <PromptInjectionScenario {...props} />;
      case 'rate-limits':
        return <RateLimitsScenario {...props} />;
    }
  };

  return (
    <div className="app-shell">
      <HeaderBar
        mode={mode}
        onModeChange={setMode}
        onReset={() => setResetSignal((prev) => prev + 1)}
      />

      <div className="workspace-layout">
        <Sidebar
          scenarios={SCENARIOS}
          activeId={activeId}
          onSelect={(id) => {
            setActiveId(id);
            setResetSignal((prev) => prev + 1);
          }}
        />

        <main className="stage-main">
          <header className="scenario-header">
            <div>
              <div className="scenario-eyebrow">{activeScenario.slide}</div>
              <h2 className="scenario-heading">{activeScenario.title}</h2>
              <p className="scenario-lead">{activeScenario.lead}</p>
            </div>
            <span
              className={`status-pill ${
                mode === 'vulnerable' ? 'is-vulnerable' : 'is-secured'
              }`}
            >
              {mode === 'vulnerable' ? 'VULNERABLE MODE' : 'SECURED MODE'}
            </span>
          </header>

          <section aria-label={activeScenario.title}>
            {renderScenario()}
          </section>

          <CodeDiffDrawer
            vulnerableCode={activeScenario.vulnerableCode}
            securedCode={activeScenario.securedCode}
          />

          <AuditPromptDrawer
            prompt={activeScenario.auditPrompt}
            scenarioKey={activeScenario.id}
          />
        </main>
      </div>
    </div>
  );
};

export default App;
