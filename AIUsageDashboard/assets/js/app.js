/**
 * AI Usage Dashboard — App Script
 * Template by lautandigital.id
 * https://lautandigital.id
 *
 * Version : 1.0.0
 * Date    : 2026-06-26
 */

'use strict';

/* ============================================================
   CONFIG & MOCK DATA
   ============================================================ */
const CONFIG = {
  animationDuration: 1200,
  budget: 100,
  currentSpend: 63.42,
  credit: 'lautandigital.id',
};

const MOCK_DATA = {
  stats: {
    totalTokens: 4_820_310,
    totalRequests: 18_742,
    totalCost: 63.42,
    avgLatency: 412,
  },

  dailyTokens: {
    labels: generateDayLabels(26),
    input:  generateRandArray(26, 80_000, 200_000),
    output: generateRandArray(26, 30_000, 90_000),
  },

  models: [
    { name: 'Claude Opus 4.8',   value: 38, color: '#6366f1' },
    { name: 'Claude Sonnet 4.6', value: 27, color: '#8b5cf6' },
    { name: 'Claude Haiku 4.5',  value: 20, color: '#3b82f6' },
    { name: 'GPT-4o',            value: 10, color: '#10b981' },
    { name: 'Gemini 1.5 Pro',    value:  5, color: '#f59e0b' },
  ],

  activity: [
    { type: 'success', text: 'Chat completion — claude-opus-4-8',    meta: '2 menit lalu',    tokens: '4,218 tokens' },
    { type: 'success', text: 'Embedding request — text-embedding-3',  meta: '7 menit lalu',    tokens: '1,024 tokens' },
    { type: 'warning', text: 'Rate limit approached — API Key #2',    meta: '15 menit lalu',   tokens: '—' },
    { type: 'success', text: 'Function call — claude-sonnet-4-6',     meta: '22 menit lalu',   tokens: '2,891 tokens' },
    { type: 'error',   text: 'Request failed — timeout 30s',          meta: '38 menit lalu',   tokens: '—' },
    { type: 'info',    text: 'New API Key added — Production Key',     meta: '1 jam lalu',      tokens: '—' },
    { type: 'success', text: 'Batch inference — claude-haiku-4-5',    meta: '2 jam lalu',      tokens: '12,450 tokens' },
  ],

  endpoints: [
    { name: '/v1/messages',       count: '9,821 reqs', pct: 100 },
    { name: '/v1/complete',       count: '4,302 reqs', pct: 44 },
    { name: '/v1/embeddings',     count: '2,918 reqs', pct: 30 },
    { name: '/v1/models',         count: '1,134 reqs', pct: 12 },
    { name: '/v1/token-count',    count: '567 reqs',   pct: 6  },
  ],
};

/* ============================================================
   UTILITIES
   ============================================================ */
function generateDayLabels(count) {
  const labels = [];
  const now = new Date(2026, 5, 26); // June 26 2026
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
  }
  return labels;
}

function generateRandArray(count, min, max) {
  return Array.from({ length: count }, () =>
    Math.floor(Math.random() * (max - min + 1)) + min
  );
}

function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

function animateCounter(el, target, formatter, duration = CONFIG.animationDuration) {
  const start = performance.now();
  const isFloat = target % 1 !== 0;

  const tick = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    const current = eased * target;
    el.textContent = formatter(isFloat ? parseFloat(current.toFixed(2)) : Math.round(current));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ============================================================
   CHART DEFAULTS
   ============================================================ */
function applyChartDefaults() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  Chart.defaults.color = isDark ? '#94a3b8' : '#6b7280';
  Chart.defaults.borderColor = isDark ? '#2d2d4e' : '#e5e7eb';
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.font.size = 12;
}

/* ============================================================
   TOKEN USAGE LINE CHART
   ============================================================ */
let tokenChart = null;

function buildTokenChart() {
  applyChartDefaults();
  const ctx = document.getElementById('tokenUsageChart');
  if (!ctx) return;

  if (tokenChart) tokenChart.destroy();

  const { labels, input, output } = MOCK_DATA.dailyTokens;

  tokenChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Input',
          data: input,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.08)',
          fill: true,
          tension: 0.45,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#6366f1',
        },
        {
          label: 'Output',
          data: output,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.06)',
          fill: true,
          tension: 0.45,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#3b82f6',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(17,24,39,0.92)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatNumber(ctx.parsed.y)} tokens`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxTicksLimit: 8, maxRotation: 0 },
        },
        y: {
          grid: { drawBorder: false },
          ticks: { callback: (v) => formatNumber(v) },
        },
      },
    },
  });
}

/* ============================================================
   MODEL DISTRIBUTION DOUGHNUT
   ============================================================ */
let modelChart = null;

function buildModelChart() {
  applyChartDefaults();
  const ctx = document.getElementById('modelDistChart');
  if (!ctx) return;

  if (modelChart) modelChart.destroy();

  const { models } = MOCK_DATA;

  modelChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: models.map((m) => m.name),
      datasets: [{
        data: models.map((m) => m.value),
        backgroundColor: models.map((m) => m.color),
        borderWidth: 0,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(17,24,39,0.92)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`,
          },
        },
      },
    },
  });

  // Render custom legend
  const legendEl = document.getElementById('donutLegend');
  if (!legendEl) return;
  legendEl.innerHTML = '';
  models.forEach((m) => {
    const item = document.createElement('div');
    item.className = 'donut-legend-item';
    item.innerHTML = `
      <span class="donut-legend-label">
        <span class="donut-legend-dot" style="background:${m.color}"></span>
        ${m.name}
      </span>
      <span class="donut-legend-value">${m.value}%</span>
    `;
    legendEl.appendChild(item);
  });
}

/* ============================================================
   BUDGET GAUGE (Doughnut half)
   ============================================================ */
let gaugeChart = null;

function buildGaugeChart() {
  const ctx = document.getElementById('gaugeChart');
  if (!ctx) return;

  if (gaugeChart) gaugeChart.destroy();

  const pct = Math.min((CONFIG.currentSpend / CONFIG.budget) * 100, 100);
  const remaining = 100 - pct;

  const gaugeColor = pct < 50 ? '#10b981' : pct < 80 ? '#f59e0b' : '#ef4444';

  gaugeChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [pct, remaining],
        backgroundColor: [gaugeColor, 'rgba(128,128,128,0.12)'],
        borderWidth: 0,
        hoverOffset: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '78%',
      rotation: -90,
      circumference: 180,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: { duration: CONFIG.animationDuration, easing: 'easeOutQuart' },
    },
  });

  // Animate gauge center value
  const gaugeValueEl = document.getElementById('gaugeValue');
  if (gaugeValueEl) {
    animateCounter(gaugeValueEl, pct, (v) => `${v}%`, CONFIG.animationDuration);
  }

  // Update budget text
  const usedEl   = document.getElementById('budgetUsed');
  const remainEl = document.getElementById('budgetRemain');
  const fillEl   = document.getElementById('budgetProgressFill');

  if (usedEl)   usedEl.textContent   = `$${CONFIG.currentSpend.toFixed(2)}`;
  if (remainEl) remainEl.textContent = `$${(CONFIG.budget - CONFIG.currentSpend).toFixed(2)}`;

  if (fillEl) {
    setTimeout(() => { fillEl.style.width = `${pct}%`; }, 100);
  }
}

/* ============================================================
   STAT CARDS — COUNTER ANIMATION
   ============================================================ */
function animateStats() {
  const { totalTokens, totalRequests, totalCost, avgLatency } = MOCK_DATA.stats;

  animateCounter(
    document.getElementById('totalTokens'),
    totalTokens,
    (v) => formatNumber(v)
  );
  animateCounter(
    document.getElementById('totalRequests'),
    totalRequests,
    (v) => formatNumber(v)
  );
  animateCounter(
    document.getElementById('totalCost'),
    totalCost,
    (v) => `$${v.toFixed(2)}`
  );
  animateCounter(
    document.getElementById('avgLatency'),
    avgLatency,
    (v) => `${v}ms`
  );
}

/* ============================================================
   ACTIVITY LIST
   ============================================================ */
function renderActivity() {
  const el = document.getElementById('activityList');
  if (!el) return;

  el.innerHTML = MOCK_DATA.activity.map((a) => `
    <div class="activity-item">
      <span class="activity-dot activity-dot--${a.type}"></span>
      <div class="activity-body">
        <div class="activity-text">${a.text}</div>
        <div class="activity-meta">${a.meta}</div>
      </div>
      <span class="activity-tokens">${a.tokens}</span>
    </div>
  `).join('');
}

/* ============================================================
   ENDPOINT LIST
   ============================================================ */
function renderEndpoints() {
  const el = document.getElementById('endpointList');
  if (!el) return;

  el.innerHTML = MOCK_DATA.endpoints.map((e) => `
    <div class="endpoint-item">
      <div class="endpoint-header">
        <span class="endpoint-name">${e.name}</span>
        <span class="endpoint-count">${e.count}</span>
      </div>
      <div class="mini-bar">
        <div class="mini-bar-fill" style="width:0%" data-width="${e.pct}%"></div>
      </div>
    </div>
  `).join('');

  // Animate bars after paint
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.querySelectorAll('.mini-bar-fill').forEach((bar) => {
        bar.style.transition = 'width 1s ease';
        bar.style.width = bar.dataset.width;
      });
    });
  });
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item a');
  const pages    = document.querySelectorAll('.page-content');
  const pageTitle     = document.getElementById('pageTitle');
  const breadcrumb    = document.getElementById('breadcrumbCurrent');

  navItems.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.page;

      // Update active nav
      document.querySelectorAll('.nav-item').forEach((li) => li.classList.remove('active'));
      link.parentElement.classList.add('active');

      // Switch pages
      pages.forEach((page) => {
        page.classList.toggle('hidden', page.id !== `page-${target}`);
      });

      // Update title
      const title = link.querySelector('span')?.textContent || target;
      if (pageTitle)  pageTitle.textContent  = title;
      if (breadcrumb) breadcrumb.textContent = title;

      // Close sidebar on mobile
      closeSidebar();
    });
  });
}

/* ============================================================
   SIDEBAR TOGGLE (MOBILE)
   ============================================================ */
function initSidebarToggle() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  const mobileBtn = document.getElementById('mobileMenuBtn');

  function openSidebar() {
    sidebar?.classList.add('open');
    overlay?.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  window.closeSidebar = function () {
    sidebar?.classList.remove('open');
    overlay?.classList.remove('active');
    document.body.style.overflow = '';
  };

  mobileBtn?.addEventListener('click', openSidebar);
  overlay?.addEventListener('click', closeSidebar);
}

/* ============================================================
   DARK MODE
   ============================================================ */
function initDarkMode() {
  const btn     = document.getElementById('darkModeToggle');
  const iconMoon = btn?.querySelector('.icon-moon');
  const iconSun  = btn?.querySelector('.icon-sun');
  const html    = document.documentElement;

  const saved = localStorage.getItem('ai-dash-theme') || 'light';
  setTheme(saved);

  btn?.addEventListener('click', () => {
    const current = html.getAttribute('data-theme') || 'light';
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('ai-dash-theme', theme);

    if (iconMoon && iconSun) {
      iconMoon.style.display = theme === 'dark' ? 'none' : 'block';
      iconSun.style.display  = theme === 'dark' ? 'block' : 'none';
    }

    // Rebuild charts with updated colors
    if (tokenChart || modelChart) {
      setTimeout(() => {
        buildTokenChart();
        buildModelChart();
      }, 50);
    }
  }
}

/* ============================================================
   EXPORT BUTTON (mock)
   ============================================================ */
function initExport() {
  document.getElementById('exportBtn')?.addEventListener('click', () => {
    const data = {
      exportedAt: new Date().toISOString(),
      credit: CONFIG.credit,
      stats: MOCK_DATA.stats,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), {
      href: url,
      download: `ai-usage-${Date.now()}.json`,
    });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  console.info(`[AI Usage Dashboard] by ${CONFIG.credit} — initialized`);

  initNavigation();
  initSidebarToggle();
  initDarkMode();
  initExport();

  animateStats();
  renderActivity();
  renderEndpoints();

  buildTokenChart();
  buildModelChart();
  buildGaugeChart();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
