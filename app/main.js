// SPDX-License-Identifier: MIT
import { overview, topic, indicatorPage, notFound } from './views.js';
import { comparePage, libraryPage, sourcesPage } from './explore.js';
import { bindChart } from './charts.js';
import { downloadCSV, escapeHTML, topicNames, format, latest } from './data-utils.js';
const main = document.querySelector('main'), dialog = document.querySelector('#search-dialog');
const state = { start: 2000, table: false, query: '', topic: 'all', sort: 'default' };
let data, route = '', detail = '';
const titles = { overview:'At a glance', economy:'Economy', people:'People & society', environment:'Environment', compare:'Country comparison', data:'Data library', sources:'Sources & methods', indicator:'Indicator explorer' };
function toast(message) {
  const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('visible');
  clearTimeout(toast.timer); toast.timer = setTimeout(()=>el.classList.remove('visible'),3500);
}
function render(navigate = false) {
  const parts = location.hash.slice(1).split('/');
  const previous = `${route}/${detail}`;
  route = parts[0] || 'overview'; detail = parts[1] || '';
  const current = data.indicators.find(i=>i.id===detail);
  if (navigate && previous!==`${route}/${detail}`) { state.start=2000; state.table=false; }
  let html;
  if (route==='overview') html=overview(data,state.start);
  else if (['economy','people','environment'].includes(route)) html=topic(data,route);
  else if (route==='indicator') html=indicatorPage(data,detail,state.start,state.table);
  else if (route==='compare') html=comparePage(data,detail,parts[2]);
  else if (route==='data') html=libraryPage(data,state.query,state.topic,state.sort);
  else if (route==='sources') html=sourcesPage(data,detail);
  else html=notFound();
  main.innerHTML=html;
  document.title=`${route==='indicator'&&current?current.name:titles[route]||'Page not found'} — Common Ground`;
  document.querySelector('#crumb').textContent=titles[route]||'Page not found';
  document.querySelectorAll('[data-route]').forEach(link=>{
    const active=link.dataset.route===(route==='indicator'&&current?current.topic:route);
    link.classList.toggle('active',active); if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  });
  bindChart(main); bindControls();
  if(navigate) {
    window.scrollTo({top:0,behavior:'instant'});
    if(route==='sources'&&detail) document.getElementById(`source-${detail}`)?.scrollIntoView({block:'center'});
  }
}
function bindControls() {
  main.querySelectorAll('[data-range]').forEach(button=>button.addEventListener('click',()=>{state.start=Number(button.dataset.range);render();}));
  main.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{state.table=button.dataset.view==='table';render();}));
  main.querySelectorAll('[data-download]').forEach(button=>button.addEventListener('click',()=>{
    const type=button.dataset.download;
    let indicators=data.indicators, countries=['GBR'], range=[2000,2023];
    if(type==='compare'){indicators=indicators.filter(i=>i.id===button.dataset.indicator);countries=Object.keys(data.countries);range=[Number(button.dataset.year),Number(button.dataset.year)];}
    else if(type!=='all')indicators=indicators.filter(i=>i.id===type||i.topic===type);
    const n=downloadCSV(indicators,countries,`common-ground-${type}.csv`,range);toast(`Downloaded ${n} observations, with source attribution.`);
  }));
  document.querySelector('#compare-indicator')?.addEventListener('change',e=>{location.hash=`compare/${e.target.value}`;});
  document.querySelector('#compare-year')?.addEventListener('change',e=>{location.hash=`compare/${document.querySelector('#compare-indicator').value}/${e.target.value}`;});
  document.querySelector('#library-topic')?.addEventListener('change',e=>{state.topic=e.target.value;render();});
  document.querySelector('#library-sort')?.addEventListener('change',e=>{state.sort=e.target.value;render();});
  document.querySelector('#library-query')?.addEventListener('input',e=>{
    const position=e.target.selectionStart;state.query=e.target.value;render();
    const input=document.querySelector('#library-query');input.focus();input.setSelectionRange(position,position);
  });
  document.querySelector('#library-reset')?.addEventListener('click',()=>{state.query='';state.topic='all';render();});
}
function search() {
  const query=document.querySelector('#search-input').value.toLowerCase().trim();
  const results=data.indicators.filter(i=>`${i.name} ${i.code} ${i.definition} ${topicNames[i.topic]}`.toLowerCase().includes(query));
  document.querySelector('#search-results').innerHTML=results.length?results.map(i=>`<a class="search-result" href="#indicator/${i.id}"><div><small>${topicNames[i.topic]}</small><strong>${i.name}</strong></div><span>${format(latest(i)[1],i)} <b>↗</b></span></a>`).join(''):`<div class="empty">No statistics matching “${escapeHTML(query)}”. Try a broader term.</div>`;
  document.querySelectorAll('.search-result').forEach(a=>a.addEventListener('click',()=>dialog.close()));
}
function openSearch(){if(!data)return;dialog.showModal();search();document.querySelector('#search-input').focus();}
document.querySelector('#search-open').addEventListener('click',openSearch);
document.querySelector('#search-close').addEventListener('click',()=>dialog.close());
document.querySelector('#search-input').addEventListener('input',search);
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();openSearch();}
});
window.addEventListener('hashchange',()=>{if(data)render(true);});
try {
  const response=await fetch(new URL('data.json',import.meta.url));
  if(!response.ok)throw new Error(`Data response ${response.status}`);
  data=await response.json();render();
} catch(error) {
  main.innerHTML='<section class="empty"><h1>The data couldn’t be loaded.</h1><p>Serve the app folder with a local HTTP server, rather than opening a file:// URL.</p><button class="button" id="retry">Try again</button></section>';
  document.querySelector('#retry').addEventListener('click',()=>location.reload());console.error(error);
}
