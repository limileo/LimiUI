import { sites as sitePages } from './apps/sites/pages';
import { pages as workflowPages } from './apps/workflow/pages';
import { pages as dashboardPages } from './apps/dashboard/data';
import { isEnglish } from './language';

// Only localize the catalog. Downloaded projects own their sample data.
const details = {
  gateway: ['AI gateway', 'Try a model, inspect its response and estimate the cost of requests.', ['Global routes', 'Python and cURL samples', 'Model filters and cost estimates']],
  notes: ['Meeting notes', 'Replay a transcript and turn decisions into action items.', ['Speaker timeline', 'Three meeting types', 'Markdown export']],
  vault: ['Private deployment', 'Compare deployment options and build a checklist for your team.', ['Exploded server view', 'Architecture comparison', 'Downloadable checklist']],
  build: ['Developer day', 'Browse speakers and sessions and plan your own agenda.', ['Wireframe artwork', 'Session filters', 'Calendar export']],
  writing: ['Writing studio', 'Rewrite a selection, review changes and restore earlier drafts.', ['Selection review', 'Draft history', 'Dictation and Markdown export']],
  agent: ['Agent workspace', 'Plan an interview analysis, grant access and track the results.', ['Task dependencies', 'Permissions and recovery', 'Evidence and reports']],
  analytics: ['AI analytics', 'Investigate shifts in traffic by day and model and verify the findings.', ['Period comparison', 'Daily breakdown', 'CSV export']],
  usage: ['Model usage', 'Track requests, tokens, latency and success rates by model.'],
  growth: ['Growth', 'Compare sign-ups, activation and purchases across channels.'],
  revenue: ['Subscription revenue', 'Review purchases, renewals and refunds for each plan.'],
} as const;

export const sites = sitePages.map(item => {
  const [title, description, features] = details[item.id];
  return isEnglish ? { ...item, title, description, features } : item;
});
export const flows = workflowPages.map(item => {
  const [title, description, features] = details[item.id];
  return isEnglish ? { ...item, title, description, features } : item;
});
export const dashboards = dashboardPages.map(item => {
  const [title, description] = details[item.id];
  return isEnglish ? { ...item, title, description } : item;
});
