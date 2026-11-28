// SPDX-License-Identifier: MIT
// Build-time only. The published site never fetches external data.
import { mkdirSync, writeFileSync } from 'node:fs';
const indicators = [
  ['population', 'SP.POP.TOTL', 'Population', 'people', 'people', 'Estimated resident population. Includes all residents regardless of citizenship.'],
  ['gdp', 'NY.GDP.MKTP.CD', 'Economic output', 'US$', 'economy', 'Gross domestic product at current market prices, converted to US dollars. Exchange rates affect comparisons.'],
  ['growth', 'NY.GDP.MKTP.KD.ZG', 'GDP growth', '%', 'economy', 'Annual percentage change in GDP at constant prices. Not a measure of household income.'],
  ['inflation', 'FP.CPI.TOTL.ZG', 'Consumer price inflation', '%', 'economy', 'Annual change in the consumer price index; an annual average, not a monthly release.'],
  ['unemployment', 'SL.UEM.TOTL.ZS', 'Unemployment', '%', 'economy', 'Share of the labour force without work but available for and seeking employment. Modelled ILO estimate.'],
  ['life', 'SP.DYN.LE00.IN', 'Life expectancy', 'years', 'people', 'Expected years of life at birth if age-specific mortality rates remained unchanged. Both sexes.'],
  ['urban', 'SP.URB.TOTL.IN.ZS', 'Urban population', '%', 'people', 'Share living in urban areas, using national definitions. Definitions differ between countries.'],
  ['older', 'SP.POP.65UP.TO.ZS', 'People aged 65 and over', '%', 'people', 'People aged 65 and above as a share of the total population.'],
  ['renewables', 'EG.FEC.RNEW.ZS', 'Renewable energy', '%', 'environment', 'Renewable energy as a share of total final energy consumption. This is not the renewable electricity share.'],
  ['forest', 'AG.LND.FRST.ZS', 'Forest cover', '%', 'environment', 'Forest area as a share of land area. Includes natural and planted forest.'],
  ['electricity', 'EG.ELC.RNEW.ZS', 'Renewable electricity', '%', 'environment', 'Electricity generated from renewable sources as a share of total electricity output.'],
  ['fertility', 'SP.DYN.TFRT.IN', 'Fertility rate', 'births per woman', 'people', 'Births per woman under the current age-specific fertility rates.']
];
const countries = { GBR: 'United Kingdom', FRA: 'France', DEU: 'Germany', USA: 'United States' };
const dataset = { source: 'World Bank, World Development Indicators', retrieved: new Date().toISOString().slice(0, 10), period: '2000–2023', countries, indicators: [] };
await Promise.all(indicators.map(async ([id, code, name, unit, topic, definition]) => {
  const url = `https://api.worldbank.org/v2/country/GBR;FRA;DEU;USA/indicator/${code}?source=2&format=json&date=2000:2023&per_page=1000`;
  let response;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { response = await fetch(url); if (response.ok) break; } catch (e) { if (attempt === 2) throw e; }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  if (!response?.ok) throw new Error(`Failed to retrieve ${code}`);
  const body = await response.json();
  if (!Array.isArray(body[1])) throw new Error(`Invalid response for ${code}`);
  const values = {};
  for (const country of Object.keys(countries)) values[country] = body[1].filter(row => row.countryiso3code === country && row.value !== null).map(row => [Number(row.date), row.value]).sort((a, b) => a[0] - b[0]);
  if (!values.GBR.length) throw new Error(`No UK observations for ${code}`);
  dataset.indicators.push({ id, code, name, unit, topic, definition, url: `https://data.worldbank.org/indicator/${code}?locations=GB`, api: url, updated: body[0].lastupdated, values });
  console.log(`${id}: ${values.GBR.length} UK observations, latest ${values.GBR.at(-1)[0]}`);
}));
dataset.indicators.sort((a, b) => indicators.findIndex(i => i[0] === a.id) - indicators.findIndex(i => i[0] === b.id));
mkdirSync('app', { recursive: true });
writeFileSync('app/data.json', JSON.stringify(dataset));
console.log('Saved authentic source observations to app/data.json');
