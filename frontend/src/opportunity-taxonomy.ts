export const opportunityTypes: Record<string, string> = {meetup: 'Meetup', training: 'Training', competition: 'Competition', cert_perk: 'Certification perk', job_fair: 'Job or internship fair', conference: 'Conference', unknown: 'Type unconfirmed'};
export const opportunityCosts: Record<string, string> = {free: 'Free', subsidized: 'Subsidized', paid: 'Paid', unknown: 'Cost unconfirmed'};
export type Taxonomy = {version: 1; type: string; cost: string; subsidized: boolean; cost_conflict: boolean; mode: string; region: string | null};
export type OpportunityFilters = {type: string; cost: string};
export const emptyOpportunityFilters: OpportunityFilters = {type: '', cost: ''};
export function validTaxonomy(value: unknown): value is Taxonomy {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return item.version === 1 && typeof item.type === 'string' && Object.hasOwn(opportunityTypes, item.type) &&
    ['free', 'paid', 'unknown'].includes(String(item.cost)) && typeof item.subsidized === 'boolean' &&
    typeof item.cost_conflict === 'boolean' && ['onsite', 'online', 'hybrid', 'unknown'].includes(String(item.mode)) &&
    (item.region === null || typeof item.region === 'string');
}
export function matchesOpportunity(item: {taxonomy?: Taxonomy}, filters: OpportunityFilters) {
  const taxonomy = validTaxonomy(item.taxonomy) ? item.taxonomy : undefined;
  return !!((!filters.type || (taxonomy?.type || 'unknown') === filters.type) &&
    (!filters.cost || (filters.cost === 'subsidized' ? taxonomy?.subsidized : (taxonomy?.cost || 'unknown') === filters.cost)));
}
