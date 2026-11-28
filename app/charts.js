// SPDX-License-Identifier: MIT
import { format, escapeHTML } from './data-utils.js';
const palette = ['#315c46', '#c86a4e', '#7b8fa2', '#b39b57'];
export function lineChart(indicator, { countries = ['GBR'], start = 2000, end = 2023, names = {} } = {}) {
  const series = countries.map(country => ({ country, rows: indicator.values[country].filter(([year]) => year >= start && year <= end) })).filter(s => s.rows.length);
  if (!series.length) return '<p class="empty">No observations in this period. Try a wider date range.</p>';
  const width = 680, height = 250, left = 53, right = 33, top = 20, bottom = 35;
  const values = series.flatMap(s => s.rows.map(r => r[1]));
  let low = Math.min(...values), high = Math.max(...values);
  const padding = (high - low || Math.abs(high) || 1) * .16;
  low -= padding; high += padding;
  if (low > 0 && indicator.id !== 'population' && indicator.id !== 'life' && indicator.id !== 'urban' && indicator.id !== 'older') low = 0;
  const x = year => left + (year - start) / (end - start || 1) * (width - left - right);
  const y = value => height - bottom - (value - low) / (high - low || 1) * (height - top - bottom);
  const axis = value => indicator.unit === 'people' ? `${(value / 1e6).toFixed(0)}m` : indicator.unit === 'US$' ? `$${(value / 1e12).toFixed(1)}tn` : value.toFixed(high - low < 8 ? 1 : 0) + (indicator.unit === '%' ? '%' : '');
  let grid = '';
  for (let n = 0; n <= 4; n++) {
    const value = low + (high - low) * n / 4;
    grid += `<line x1="${left}" y1="${y(value)}" x2="${width-right}" y2="${y(value)}" class="gridline"/><text x="${left-12}" y="${y(value)+3}" text-anchor="end" class="axis">${axis(value)}</text>`;
  }
  const years = [...new Set([start, Math.round(start + (end - start) / 3), Math.round(start + (end - start) * 2 / 3), end])];
  grid += years.map(year => `<text x="${x(year)}" y="${height-10}" text-anchor="middle" class="axis">${year}</text>`).join('');
  const path = series.map((s, idx) => {
    const coordinates = s.rows.map(([year, value]) => [x(year), y(value)]);
    const points = coordinates.map(p => p.join(',')).join(' ');
    const last = coordinates.at(-1);
    return `${series.length === 1 ? `<polygon points="${x(s.rows[0][0])},${height-bottom} ${points} ${last[0]},${height-bottom}" fill="url(#chart-fill)"/>` : ''}<polyline points="${points}" fill="none" stroke="${palette[idx]}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${palette[idx]}" stroke="white" stroke-width="2"/>`;
  }).join('');
  const allYears = [...new Set(series.flatMap(s => s.rows.map(r => r[0])))].sort();
  const hitboxes = allYears.map(year => {
    const label = `${year} · ` + series.map(s => {
      const row = s.rows.find(r => r[0] === year);
      return `${names[s.country] || s.country}: ${row ? format(row[1], indicator) : 'Not available'}`;
    }).join(' · ');
    return `<g class="chart-hit" tabindex="0" role="img" aria-label="${escapeHTML(label)}" data-label="${escapeHTML(label)}"><rect x="${x(year)-Math.max(6,(width-left-right)/(end-start||1)/2)}" y="${top}" width="${Math.max(12,(width-left-right)/(end-start||1))}" height="${height-top-bottom}" fill="transparent"/><line x1="${x(year)}" x2="${x(year)}" y1="${top}" y2="${height-bottom}" class="crosshair"/>${series.map((s,idx) => { const row = s.rows.find(r => r[0] === year); return row ? `<circle cx="${x(year)}" cy="${y(row[1])}" r="4" fill="${palette[idx]}" class="hover-point"/>` : ''; }).join('')}<title>${escapeHTML(label)}</title></g>`;
  }).join('');
  return `<div class="chart-wrap"><svg class="line-chart" viewBox="0 0 ${width} ${height}" role="group" aria-label="${escapeHTML(indicator.name)} time series, ${start} to ${end}. Focus a year to read values."><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8da870" stop-opacity=".25"/><stop offset="1" stop-color="#8da870" stop-opacity=".015"/></linearGradient></defs>${grid}${path}${hitboxes}</svg><div class="chart-readout" aria-live="polite">Hover or focus a year to explore the numbers</div></div>`;
}
export function bindChart(root = document) {
  root.querySelectorAll('.chart-hit').forEach(hit => {
    const show = () => { hit.closest('.chart-wrap').querySelector('.chart-readout').textContent = hit.dataset.label; };
    hit.addEventListener('pointerenter', show); hit.addEventListener('focus', show);
    hit.addEventListener('click', show);
  });
}
export function comparisonBars(indicator, countries, names, year) {
  const rows = countries.map(country => ({ country, value: indicator.values[country].find(r => r[0] === year)?.[1] })).filter(r => r.value != null).sort((a,b) => b.value-a.value);
  const max = Math.max(...rows.map(r => Math.abs(r.value)), 1);
  return `<div class="comparison-bars">${rows.map(row => `<div class="bar-row"><div class="bar-label"><span>${names[row.country]}</span><strong>${format(row.value, indicator)}</strong></div><div class="bar-track"><div class="bar-fill ${row.country === 'GBR' ? 'uk' : ''}" style="width:${Math.max(1,Math.abs(row.value)/max*100)}%"></div></div></div>`).join('')}</div>`;
}
export const legend = (countries, names) => countries.map((c, idx) => `<span class="chart-legend"><i class="legend-dot" style="background:${palette[idx]}"></i>${names[c]}</span>`).join('');
