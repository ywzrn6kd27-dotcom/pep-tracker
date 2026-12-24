const BUILT_IN = ['Reta', 'Tirz'];
const COLORS = ['#64a8ff', '#a78bfa', '#2fbf93', '#e8a23a', '#ef6a6a', '#2bb8d6', '#e66fbd', '#8fb33a'];

export function listCompounds(state) {
  return [...new Set([
    ...BUILT_IN,
    ...Object.keys(state.settings.formulas || {}),
    ...[...state.injections, ...state.supplies, ...state.preparedVials].map(r => r.compound)
  ].filter(Boolean))];
}
export const colorFor = (compounds, name) => COLORS[Math.max(0, compounds.indexOf(name)) % COLORS.length];
export const hasHalfLife = (settings, name) => Number(settings.formulas?.[name]?.halfLifeDays) > 0;
export const isInUse = (state, name) => BUILT_IN.includes(name)
  || [...state.injections, ...state.supplies, ...state.preparedVials].some(r => r.compound === name);
export const matchName = (compounds, name) =>
  compounds.find(c => c.toLowerCase() === String(name).trim().toLowerCase()) || String(name).trim();
