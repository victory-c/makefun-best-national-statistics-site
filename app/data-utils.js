// SPDX-License-Identifier: MIT
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function format(value, indicator, compact = true) {
  if (value == null) return 'Not available';
  const unit = indicator.unit;
  if (compact && unit === 'people') return `${(value / 1e6).toFixed(2)}m`;
  if (compact && unit === 'US$') return `$${(value / 1e12).toFixed(2)}tn`;
  if (unit === '%') return `${value.toFixed(1)}%`;
  if (unit === 'years') return `${value.toFixed(1)} years`;
  if (unit === 'births per woman') return `${value.toFixed(2)}`;
  return `${unit === 'US$' ? '$' : ''}${new Intl.NumberFormat('en-GB', { maximumFractionDigits: unit === 'people' || unit === 'US$' ? 0 : 2 }).format(value)}`;
}
export const latest = (indicator, country = 'GBR') => indicator.values[country].at(-1);
export function change(indicator) {
  const values = indicator.values.GBR;
  const [year, value] = values.at(-1);
  const previous = values.find(v => v[0] === year - 1);
  if (!previous) return 'No previous-year observation';
  const delta = indicator.unit === '%' ? value - previous[1] : (value / previous[1] - 1) * 100;
  return `${delta >= 0 ? '↑' : '↓'} ${Math.abs(delta).toFixed(1)}${indicator.unit === '%' ? ' pp' : '%'} vs ${previous[0]}`;
}
export function downloadCSV(indicators, countries, filename = 'common-ground-uk.csv', range = [2000, 2023]) {
  const rows = [['country', 'indicator', 'indicator_code', 'year', 'value', 'unit', 'source', 'source_url']];
  for (const i of indicators) for (const country of countries) for (const [year, value] of i.values[country] ?? []) {
    if (year >= range[0] && year <= range[1]) rows.push([country, i.name, i.code, year, value, i.unit, 'World Bank WDI', i.url]);
  }
  const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  return rows.length - 1;
}
export function sourceNote(indicator) {
  return `<a href="#sources/${indicator.id}">World Bank · ${indicator.code} ↗</a>`;
}
export const topicNames = { economy: 'Economy', people: 'People & society', environment: 'Environment' };
export function metricCard(indicator) {
  const [year, value] = latest(indicator);
  return `<a class="stat-card" href="#indicator/${indicator.id}"><div class="stat-top"><span>${indicator.name}</span><span>${year}</span></div><div class="stat-number">${format(value, indicator).replace(' years', ' <small>yrs</small>')}</div><div class="stat-change"><strong>${change(indicator)}</strong></div>${sparkline(indicator.values.GBR, indicator.id)}<div class="stat-foot"><span>World Bank · WDI</span><span>Explore ↗</span></div></a>`;
}
export function sparkline(values, id) {
  const width = 180, height = 31, nums = values.map(v => v[1]);
  const min = Math.min(...nums), max = Math.max(...nums);
  const coords = nums.map((n, idx) => [idx * width / (nums.length - 1), height - 3 - (n - min) / (max - min || 1) * (height - 8)]);
  const points = coords.map(p => p.join(',')).join(' ');
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="fade-${id}" x2="0" y2="1"><stop stop-color="#718a5d" stop-opacity=".17"/><stop offset="1" stop-color="#718a5d" stop-opacity="0"/></linearGradient></defs><polygon points="0,${height} ${points} ${width},${height}" fill="url(#fade-${id})"/><polyline points="${points}" fill="none" stroke="#789267" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
}
