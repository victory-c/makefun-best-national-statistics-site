// SPDX-License-Identifier: MIT
import { format, latest, change, metricCard, sourceNote, topicNames, escapeHTML } from './data-utils.js';
import { lineChart, legend, comparisonBars } from './charts.js';
const descriptions = {
  economy: ['The economy,<br><em>beyond the headlines.</em>', 'Output, prices and work. Follow the forces shaping everyday life, and see the long view behind the latest number.'],
  people: ['A changing country.<br><em>A human story.</em>', 'How many of us there are, how we live, and how long we live. Explore the numbers behind a changing population.'],
  environment: ['Our shared home.<br><em>Our changing footprint.</em>', 'From the energy we use to the land we protect. Follow the UK’s transition with clearly dated, comparable observations.']
};
export function hero(eyebrow, title, description, action = '') {
  return `<section class="hero"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action ? `<div class="hero-aside">${action}</div>` : ''}</section>`;
}
export function sourceStrip(data) {
  return `<div class="source-strip"><span aria-hidden="true">◎</span><div>Real observations. Clear context. Data from the World Bank, 2000–2023; energy through 2021.<br>Retrieved ${data.retrieved}. This is a fixed historical edition, not a live release. <a href="#sources">Meet the sources ↗</a></div></div>`;
}
export function overview(data, start = 2000) {
  const find = id => data.indicators.find(i => i.id === id), pop = find('population');
  const increase = (latest(pop)[1] / pop.values.GBR[0][1] - 1) * 100;
  return `${hero('The national picture / 01', 'The UK, <em>in perspective.</em>', 'A clearer view of a country in motion. Explore the people, the economy<br class="desktop-break"> and the environment — one trusted number at a time.', '<span class="date-stamp">A snapshot of 2023 · with historical context</span><button class="button" data-download="all">↓ <span>Download the data</span></button>')}
    <div class="section-title"><h2>A few numbers. A bigger picture.</h2><span class="eyebrow">Latest in this edition</span></div>
    <div class="stat-grid">${['population','gdp','inflation','life'].map(id => metricCard(find(id))).join('')}</div>
    <div class="dashboard-grid"><section class="panel"><div class="panel-header"><div><div class="panel-kicker">People & society</div><h2>A country that keeps growing.</h2><div class="panel-subtitle">UK population · millions of people</div></div><a class="pill" href="#indicator/population">Explore ↗</a></div><div class="chart-toolbar"><span class="chart-legend"><i class="legend-dot"></i>United Kingdom</span>${rangeButtons(start)}</div><div id="overview-chart">${lineChart(pop,{start})}</div><div class="panel-foot">${sourceNote(pop)}<span>Annual estimates · 2000–2023</span></div></section>
    <aside class="panel editorial"><div><div class="panel-kicker">The longer view</div><h2>More people.<br>More possibilities.<br><em>New questions.</em></h2><div class="editorial-number">+${increase.toFixed(1)}<small>% since 2000</small></div><p>The UK added ${((latest(pop)[1]-pop.values.GBR[0][1])/1e6).toFixed(1)} million people between 2000 and 2023. That changes what we need from homes, services and our shared spaces.</p></div><a href="#people">Explore people & society <span>↗</span></a><div class="editorial-orbit" aria-hidden="true"></div></aside></div>
    <div class="section-title"><h2>Follow your curiosity.</h2><a href="#data">Browse all 12 indicators ↗</a></div>
    <div class="topic-grid">${[['economy','↗','The economy','From the size of our economy to the cost of living.','4 indicators'],['people','◎','People & society','The lives, places and generations that make us.','5 indicators'],['environment','❋','Our environment','Energy, land and the transition ahead.','3 indicators']].map(([id,icon,title,desc,count])=>`<a class="topic-card" href="#${id}"><span class="topic-icon" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${desc}</p><div class="topic-bottom"><span>${count} · explore the topic</span><span>↗</span></div></a>`).join('')}</div>${sourceStrip(data)}`;
}
export function rangeButtons(start) {
  return `<div class="segments" aria-label="Chart period">${[[2019,'5Y'],[2014,'10Y'],[2000,'All years']].map(([year,label])=>`<button data-range="${year}" aria-pressed="${start===year}">${label}</button>`).join('')}</div>`;
}
export function topic(data, id) {
  const indicators = data.indicators.filter(i=>i.topic===id);
  const [title, desc] = descriptions[id];
  return `${hero(`${topicNames[id]} / the detail`,title,desc,`<button class="button" data-download="${id}">↓ Download topic data</button>`)}
  ${id==='environment' ? '<div class="notice"><strong>A note on time.</strong> The energy series available in this edition end in 2021; forest cover extends to 2023. These measures are not a current energy dashboard.</div>' : ''}
  <div class="stat-grid topic-metrics">${indicators.map(metricCard).join('')}</div>
  <div class="section-title"><h2>The story in the series.</h2><span class="eyebrow">2000–2023 · explore any chart</span></div>
  <div class="topic-chart-grid">${indicators.map(i=>`<section class="panel"><div class="panel-header"><div><div class="panel-kicker">${i.unit}</div><h2>${i.name}</h2></div><a class="pill" href="#indicator/${i.id}">Full series ↗</a></div><div class="panel-subtitle">${i.definition}</div>${lineChart(i)}<div class="panel-foot">${sourceNote(i)}<span>Through ${latest(i)[0]}</span></div></section>`).join('')}</div>${sourceStrip(data)}`;
}
export function indicatorPage(data, id, start = 2000, showTable = false) {
  const i = data.indicators.find(i=>i.id===id);
  if (!i) return notFound();
  const [year,value]=latest(i), first=i.values.GBR[0], rows=i.values.GBR.filter(r=>r[0]>=start);
  return `<a class="back-link" href="#${i.topic}">← ${topicNames[i.topic]}</a>${hero(`${topicNames[i.topic]} / ${i.code}`,i.name,i.definition,`<button class="button" data-download="${i.id}">↓ Download CSV</button>`)}
    <div class="detail-stats"><div><span>Latest observation</span><strong>${format(value,i)}</strong><small>${year} · United Kingdom</small></div><div><span>Year-on-year change</span><strong class="smaller">${change(i).split(' vs ')[0]}</strong><small>Compared with ${year-1}; pp = percentage points</small></div><div><span>The long view</span><strong class="smaller">${format(first[1],i)}</strong><small>First observation in this edition · ${first[0]}</small></div></div>
    <section class="panel detail-chart"><div class="panel-header"><div><div class="panel-kicker">A little historical context</div><h2>${i.name} over time</h2></div><div class="segments" aria-label="Presentation"><button data-view="chart" aria-pressed="${!showTable}">Chart</button><button data-view="table" aria-pressed="${showTable}">Table</button></div></div><div class="chart-toolbar"><span class="chart-legend"><i class="legend-dot"></i>United Kingdom · ${i.unit}</span>${rangeButtons(start)}</div>${showTable ? seriesTable(i,rows) : lineChart(i,{start})}<div class="panel-foot">${sourceNote(i)}<span>${rows.length} observations · ${start}–${year}</span></div></section>
    <div class="method-grid"><section><div class="panel-kicker">Read this number correctly</div><h2>What it tells us.</h2><p>${i.definition}</p><p>${caveat(i)}</p></section><section><div class="panel-kicker">Make it useful</div><h2>Add some perspective.</h2><p>A single number only tells part of the story. Compare the same definition, in the same year, across countries.</p><a class="button" href="#compare/${i.id}">Compare with other countries ↗</a></section></div>${sourceStrip(data)}`;
}
export function seriesTable(i,rows) {
  return `<div class="table-scroll"><table><caption class="sr-only">United Kingdom ${i.name}, ${i.unit}</caption><thead><tr><th scope="col">Year</th><th scope="col">Value (${i.unit})</th><th scope="col">Country</th></tr></thead><tbody>${[...rows].reverse().map(([year,value])=>`<tr><th scope="row">${year}</th><td>${format(value,i,false)}</td><td>United Kingdom</td></tr>`).join('')}</tbody></table></div>`;
}
export function caveat(i) {
  if (i.id==='gdp') return 'Current US-dollar GDP changes with both prices and exchange rates. Use GDP growth to examine changes in real economic activity.';
  if (i.id==='inflation') return 'A lower inflation rate means prices are rising more slowly, not that prices have fallen. This annual average may differ from a December-to-December headline.';
  if (i.id==='renewables' || i.id==='electricity') return 'Electricity is only part of energy use. Do not confuse the share of renewable electricity with the share of total final energy supplied by renewables. Energy observations here end in 2021.';
  if (i.id==='growth') return 'Real growth removes price changes. It does not account for population change, inequality, unpaid work or environmental costs.';
  if (i.id==='unemployment') return 'This is a modelled ILO estimate, not the count of benefit claimants. People outside the labour force are not counted as unemployed.';
  if (i.id==='life') return 'This is a period life-expectancy estimate, not a prediction of how long an individual child will live. It reflects mortality patterns in the observation year.';
  return 'National averages can hide differences by age, region and income. These series may be revised; all observations shown are from the same frozen World Bank extract.';
}
export function notFound() { return `${hero('A small detour','That page isn’t here.','The link may be incomplete. Find your way back to the national picture.')}<a class="button dark" href="#overview">Back to the overview ↗</a>`; }
