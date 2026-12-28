export function scoreItem(item, now = Date.now()) {
  const ageDays = Math.max(0, (now - Date.parse(item.updated_at)) / 86400000);
  const labels = (item.labels || []).map(l => (typeof l === 'string' ? l : l.name || '').toLowerCase());
  let score = Math.min(40, ageDays * 2);
  const reasons = [];
  if (ageDays >= 7) reasons.push(`stale ${Math.floor(ageDays)}d`);
  if (labels.some(l => /bug|critical|security|urgent/.test(l))) { score += 35; reasons.push('urgent label'); }
  if (labels.some(l => /deadline|hackathon|competition/.test(l))) { score += 25; reasons.push('deadline label'); }
  if (!item.assignee) { score += 10; reasons.push('unassigned'); }
  if (item.pull_request) { score += 5; reasons.push('pull request'); }
  if ((item.comments || 0) >= 5) { score += 10; reasons.push('active discussion'); }
  return { ...item, score: Math.round(score), reasons };
}
export function buildBrief(items, now = Date.now()) {
  const ranked = items.map(i => scoreItem(i, now)).sort((a, b) => b.score - a.score);
  return {
    generated_at: new Date(now).toISOString(),
    total: ranked.length,
    urgent: ranked.filter(i => i.score >= 60).length,
    top: ranked.slice(0, 10),
    verdict: ranked.length === 0 ? 'All clear. The snow globe is calm.'
      : ranked[0].score >= 60 ? `Start with "${ranked[0].title}" — highest risk of going cold.`
      : 'Nothing is on fire. Clear the top item and the day is yours.'
  };
}
export const DEMO_ITEMS = [
  { id: 1, title: 'Submit Hack-mas demo before midnight PST', html_url: '#', updated_at: new Date(Date.now() - 9 * 86400000).toISOString(), labels: [{ name: 'deadline' }, { name: 'hackathon' }], assignee: null, comments: 6 },
  { id: 2, title: 'Fix mobile touch joystick inversion', html_url: '#', updated_at: new Date(Date.now() - 3 * 86400000).toISOString(), labels: [{ name: 'bug' }], assignee: { login: 'lalangweb3' }, comments: 2 },
  { id: 3, title: 'Polish snow texture contrast', html_url: '#', updated_at: new Date(Date.now() - 1 * 86400000).toISOString(), labels: [{ name: 'enhancement' }], assignee: { login: 'lalangweb3' }, comments: 1, pull_request: {} }
];
