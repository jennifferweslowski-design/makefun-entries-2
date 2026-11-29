// America by the Numbers — page logic.
// Hash routes: #/overview, #/population, #/economy, #/compare, #/sources.
// Every control on the page updates real content from data.js.

import {
  YEARS, POPULATION, GDP, UNEMPLOYMENT, INFLATION, MEDIAN_INCOME,
  AGE_GROUPS, GDP_SECTORS, STATES, SOURCES, headline, series,
} from './data.js';
import { lineChart, barChart, shareBars } from './charts.js';

const NAVY = '#14263f';
const BLUE = '#2f6fb2';
const TEAL = '#2a8a7a';
const AMBER = '#e8a33d';

let currentYear = 2024;
let trendKind = 'line';

function money(v) {
  return '$' + v.toFixed(2) + ' trillion';
}

function dollars(v) {
  return '$' + v.toLocaleString('en-US');
}

function delta(table, year) {
  const prev = table[year - 1];
  if (prev === undefined) return '';
  const d = table[year] - prev;
  const sign = d >= 0 ? '+' : '';
  return sign + d.toFixed(1);
}

function el(id) {
  return document.getElementById(id);
}

function renderHeadline() {
  const h = headline(currentYear);
  el('stat-pop').textContent = h.population.toFixed(1);
  el('stat-pop-delta').textContent = POPULATION[currentYear - 1] === undefined
    ? 'First year in the series'
    : 'Up ' + delta(POPULATION, currentYear) + ' million on ' + (currentYear - 1);
  el('stat-gdp').textContent = h.gdp.toFixed(2);
  el('stat-gdp-delta').textContent = GDP[currentYear - 1] === undefined
    ? 'First year in the series'
    : 'Up $' + delta(GDP, currentYear) + ' trillion on ' + (currentYear - 1);
  el('stat-unemp').textContent = h.unemployment.toFixed(1);
  const prevUnemp = UNEMPLOYMENT[currentYear - 1];
  el('stat-unemp-delta').textContent = prevUnemp === undefined
    ? 'First year in the series'
    : (h.unemployment > prevUnemp ? 'Up ' : 'Down ') +
      Math.abs(h.unemployment - prevUnemp).toFixed(1) +
      ' points on ' + (currentYear - 1);
  el('stat-infl').textContent = h.inflation.toFixed(1);
  el('stat-infl-delta').textContent =
    'CPI annual average, ' + currentYear;
  el('headline-year').textContent = currentYear;
  el('headline-note').textContent =
    'Headline figures for ' + currentYear + '. Population: U.S. Census Bureau. ' +
    'GDP: Bureau of Economic Analysis. Unemployment and inflation: Bureau of ' +
    'Labor Statistics. Median household income ' + dollars(h.income) + ' (Census Bureau).';
}

function renderTrend() {
  const points = series(GDP);
  const box = el('trend-chart');
  if (trendKind === 'line') {
    box.innerHTML = lineChart(points, '', BLUE);
  } else {
    box.innerHTML = barChart(
      points.map((p) => ({ label: String(p.year).slice(2), value: p.value })),
      '', BLUE);
  }
  el('trend-caption').textContent =
    'Nominal GDP, ' + YEARS[0] + '–' + YEARS[YEARS.length - 1] +
    ', trillions of dollars. Source: Bureau of Economic Analysis. ' +
    '2024: ' + money(GDP[2024]) + '.';
}

function renderPopulation() {
  el('pop-chart').innerHTML = lineChart(series(POPULATION), 'm', NAVY);
  el('pop-caption').textContent =
    'Resident population, July 1 estimates, millions. Source: U.S. Census Bureau. ' +
    '2024: ' + POPULATION[2024].toFixed(1) + ' million — the fastest growth since 2001.';
  el('age-chart').innerHTML = shareBars(AGE_GROUPS, TEAL);
  el('age-caption').textContent =
    'Share of the population by age group, 2024. Source: U.S. Census Bureau estimates.';
}

function renderEconomy() {
  el('unemp-chart').innerHTML = lineChart(series(UNEMPLOYMENT), '%', AMBER);
  el('unemp-caption').textContent =
    'Annual average unemployment rate, percent. Source: Bureau of Labor Statistics. ' +
    'The 2020 spike to 8.1% was the pandemic year; 2024 averaged 4.0%.';
  el('infl-chart').innerHTML = barChart(
    series(INFLATION).map((p) => ({ label: String(p.year).slice(2), value: p.value })),
    '%', AMBER);
  el('infl-caption').textContent =
    'CPI inflation, annual average percent change. Source: Bureau of Labor Statistics. ' +
    'Peaked at 8.0% in 2022, back to 2.9% in 2024.';
  el('sector-chart').innerHTML = shareBars(GDP_SECTORS, BLUE);
  el('sector-caption').textContent =
    'Share of GDP by broad sector, 2024. Source: Bureau of Economic Analysis.';
}

function stateRow(s) {
  return '<tr><td>' + s.name + ' (' + s.abbr + ')</td>' +
    '<td class="num">' + s.pop.toFixed(1) + '</td>' +
    '<td class="num">$' + s.gdp.toFixed(2) + 'T</td>' +
    '<td class="num">' + s.unemp.toFixed(1) + '%</td></tr>';
}

function renderStates(filter) {
  const q = (filter || '').trim().toLowerCase();
  const rows = STATES.filter((s) => !q || s.name.toLowerCase().includes(q));
  el('state-rows').innerHTML = rows.length
    ? rows.map(stateRow).join('')
    : '<tr><td colspan="4">No state matches “' + filter + '”. Try another name.</td></tr>';
  el('state-count').textContent = rows.length + ' of ' + STATES.length + ' states shown';
}

function fillStateSelect(select, selected) {
  select.innerHTML = STATES.map((s) =>
    '<option value="' + s.abbr + '"' + (s.abbr === selected ? ' selected' : '') +
    '>' + s.name + '</option>').join('');
}

function renderCompare() {
  const a = STATES.find((s) => s.abbr === el('compare-a').value);
  const b = STATES.find((s) => s.abbr === el('compare-b').value);
  if (!a || !b) return;
  const box = (s) => '<div class="compare-box"><h4>' + s.name + '</h4><dl>' +
    '<dt>Population</dt><dd>' + s.pop.toFixed(1) + ' million</dd>' +
    '<dt>GDP</dt><dd>$' + s.gdp.toFixed(2) + ' trillion</dd>' +
    '<dt>Unemployment</dt><dd>' + s.unemp.toFixed(1) + '%</dd>' +
    '<dt>GDP per person</dt><dd>$' +
    Math.round((s.gdp * 1e12) / (s.pop * 1e6)).toLocaleString('en-US') + '</dd>' +
    '</dl></div>';
  el('compare-out').innerHTML = box(a) + box(b);
  const bigger = a.pop >= b.pop ? a : b;
  const richer = (a.gdp / a.pop) >= (b.gdp / b.pop) ? a : b;
  el('compare-verdict').textContent =
    bigger.name + ' has the larger population (' + bigger.pop.toFixed(1) +
    ' million), while ' + richer.name + ' has the higher GDP per person. ' +
    'Figures: Census Bureau and BEA, 2024.';
}

function renderSources() {
  el('source-list').innerHTML = SOURCES.map((s) =>
    '<div class="card"><p class="label">' + s.name + '</p><p><b>' + s.what +
    '</b></p><p class="change">' + s.note + '</p></div>').join('');
}

const PAGES = ['overview', 'population', 'economy', 'compare', 'sources'];

function show(page) {
  if (!PAGES.includes(page)) page = 'overview';
  for (const p of PAGES) {
    el('page-' + p).classList.toggle('visible', p === page);
  }
  document.querySelectorAll('nav.main a').forEach((a) => {
    a.classList.toggle('active', a.dataset.page === page);
  });
  if (page === 'population') renderPopulation();
  if (page === 'economy') renderEconomy();
  if (page === 'compare') renderCompare();
  if (page === 'sources') renderSources();
  window.scrollTo(0, 0);
}

function route() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  show(hash || 'overview');
}

function init() {
  const yearSelect = el('year-select');
  yearSelect.innerHTML = YEARS.map((y) =>
    '<option value="' + y + '"' + (y === currentYear ? ' selected' : '') + '>' + y +
    '</option>').join('');
  yearSelect.addEventListener('change', () => {
    currentYear = Number(yearSelect.value);
    renderHeadline();
  });

  document.querySelectorAll('button.toggle[data-chart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      trendKind = btn.dataset.chart;
      document.querySelectorAll('button.toggle[data-chart]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b === btn)));
      renderTrend();
    });
  });

  el('state-search').addEventListener('input', (e) => renderStates(e.target.value));
  fillStateSelect(el('compare-a'), 'CA');
  fillStateSelect(el('compare-b'), 'TX');
  el('compare-a').addEventListener('change', renderCompare);
  el('compare-b').addEventListener('change', renderCompare);

  window.addEventListener('hashchange', route);
  renderHeadline();
  renderTrend();
  renderStates('');
  route();
}

init();
