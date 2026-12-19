export interface ComponentSpec{name:string;states:string[];aria:Record<string,string>;keyboard:string[];agentRules:string[]}
export const buttonSpec:ComponentSpec={name:'button',states:['default','hover','focus-visible','active','disabled','loading'],aria:{role:'button'},keyboard:['Enter','Space'],agentRules:['Use package-root import','Keep visible focus ring','Label icon-only buttons']};
