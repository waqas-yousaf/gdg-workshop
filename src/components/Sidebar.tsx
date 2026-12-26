import React from 'react';
import { ScenarioId, ScenarioMeta } from '../types/lab';

interface SidebarProps {
  scenarios: ScenarioMeta[];
  activeId: ScenarioId;
  onSelect: (id: ScenarioId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  scenarios,
  activeId,
  onSelect,
}) => {
  return (
    <aside className="sidebar" aria-label="Talk Scenarios">
      <span className="sidebar-label">Talk Scenarios (5)</span>
      <nav aria-label="Scenario Navigation">
        <ul className="scenario-nav-list">
          {scenarios.map((scenario, index) => {
            const isActive = scenario.id === activeId;
            return (
              <li key={scenario.id}>
                <button
                  type="button"
                  className={`scenario-tab ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelect(scenario.id)}
                >
                  <span className="scenario-tab-meta">
                    <span>0{index + 1}</span>
                    <span>{scenario.slide}</span>
                  </span>
                  <span className="scenario-tab-title">
                    {scenario.shortTitle}
                  </span>
                  <span className="scenario-tab-sub">{scenario.subtitle}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <strong>Offline Stage Sandbox</strong>
        <span>100% simulated backend state. Zero real API keys or network calls.</span>
      </div>
    </aside>
  );
};
