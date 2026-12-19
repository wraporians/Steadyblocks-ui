export interface ComponentSpec {
  name: string;
  states: string[];
  aria: Record<string, string>;
  keyboard: string[];
  agentRules: string[];
}
