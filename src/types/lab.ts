export type SecurityMode = 'vulnerable' | 'secured';

export type ScenarioId =
  | 'client-secrets'
  | 'idor'
  | 'slopsquatting'
  | 'prompt-injection'
  | 'rate-limits';

export interface ScenarioMeta {
  id: ScenarioId;
  slide: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  lead: string;
  vulnerableCode: string;
  securedCode: string;
  auditPrompt: string;
}

export interface ScenarioProps {
  mode: SecurityMode;
  resetSignal: number;
}
