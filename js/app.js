/* ===== NETPUFF SENTINEL — APP BOOTSTRAP ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Store = () => window.NPS.Store;
const Router = () => window.NPS.Router;

/* ===== TOAST NOTIFICATIONS ===== */
function toast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>', error:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-red)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>', warning:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', info:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-electric-light)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div class="toast-icon">${icons[type]||icons.info}</div><div class="toast-message">${message}</div><button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(el);
  setTimeout(() => { el.style.opacity='0'; el.style.transform='translateX(100%)'; el.style.transition='all 0.3s'; setTimeout(()=>el.remove(),300); }, duration);
}

/* ===== THEME ===== */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme || 'dark');
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.title = theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
  Store().updateSettings({ theme });
}

function toggleTheme() {
  const current = Store().getSetting('theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* ===== SIDEBAR ===== */
const MODULE_SIDEBARS = {
  erp: {
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    color:'#2563eb', name:'Nexora ERP',
    items:[
      {label:'Dashboard', icon:'📊', route:'erp'},
      {label:'Productos', icon:'📦', route:'erp/products'},
      {label:'Pedidos', icon:'🛒', route:'erp/orders'},
      {label:'Clientes', icon:'👥', route:'erp/customers'},
      {label:'Tienda', icon:'🏪', route:'erp/store'},
      {label:'Analítica Web', icon:'📈', route:'erp/analytics'},
    ]
  },
  lab: {
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M9 3h6M9 3v6l-6 11a2 2 0 0 0 1.74 3h14.52a2 2 0 0 0 1.74-3L15 9V3"/></svg>`,
    color:'#0d9488', name:'NetPuff LAB',
    items:[
      {label:'Topología', icon:'🌐', route:'lab/topology'},
      {label:'Generar tráfico', icon:'⚡', route:'lab/traffic'},
      {label:'Experimentos', icon:'⚗', route:'lab/experiments'},
      {label:'Registros HTTP', icon:'📋', route:'lab/logs'},
      {label:'Dataset', icon:'🗃', route:'lab/dataset'},
    ]
  },
  ai: {
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>`,
    color:'#7c3aed', name:'AI Engine',
    items:[
      {label:'Características', icon:'🔬', route:'ai/features'},
      {label:'Modelos', icon:'🤖', route:'ai/models'},
      {label:'Entrenamiento', icon:'⚙', route:'ai/training'},
      {label:'Comparación', icon:'📊', route:'ai/comparison'},
    ]
  },
  sentinel: {
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    color:'#2563eb', name:'NetPuff Sentinel',
    items:[
      {label:'Monitor', icon:'🛡', route:'sentinel/monitor'},
      {label:'Detección', icon:'🔍', route:'sentinel/detection'},
      {label:'Sesiones', icon:'📋', route:'sentinel/sessions'},
      {label:'Alertas', icon:'🔔', route:'sentinel/alerts', badge: () => (Store().getState('alerts')||[]).filter(a=>a.status==='Nueva').length || 0 },
      {label:'Reportes', icon:'📄', route:'sentinel/reports'},
      {label:'Configuración', icon:'⚙', route:'sentinel/settings'},
    ]
  },
};

function getModuleKey(route) {
  if (route.startsWith('erp')) return 'erp';
  if (route.startsWith('lab')) return 'lab';
  if (route.startsWith('ai')) return 'ai';
  if (route.startsWith('sentinel')) return 'sentinel';
  return null;
}

let sidebarCollapsed = false;

function renderSidebar(route) {
  const sidebar = document.getElementById('sidebar');
  const bodyLayout = document.getElementById('body-layout');
  const moduleKey = getModuleKey(route);

  if (!moduleKey || route === 'portal') {
    sidebar.style.display = 'none';
    document.body.classList.add('no-sidebar');
    if (bodyLayout) bodyLayout.style.marginLeft = '0';
    return;
  }

  sidebar.style.display = 'flex';
  document.body.classList.remove('no-sidebar');

  const cfg = MODULE_SIDEBARS[moduleKey];
  if (!cfg) return;

  sidebar.innerHTML = `
    <div class="sidebar-module-header">
      <div class="sidebar-module-icon" style="background:${cfg.color}22">${cfg.icon}</div>
      <span class="sidebar-module-name" style="color:${cfg.color}">${cfg.name}</span>
    </div>
    <nav class="sidebar-nav">
      ${cfg.items.map(item => {
        const isActive = route === item.route || route.startsWith(item.route + '/');
        const badge = item.badge ? item.badge() : 0;
        return `<a class="sidebar-nav-item ${isActive?'active':''}" href="#${item.route}" onclick="NPS.Router.navigate('${item.route}')">
          <span class="nav-icon">${item.icon}</span>
          <span>${item.label}</span>
          ${badge > 0 ? `<span class="sidebar-badge">${badge}</span>` : ''}
        </a>`;
      }).join('')}
    </nav>
    <div class="sidebar-footer">
      <a class="sidebar-nav-item" href="#portal" onclick="NPS.Router.navigate('portal')">
        <span class="nav-icon">◀</span><span>Portal</span>
      </a>
    </div>
    <button class="sidebar-toggle" onclick="NPS.App.toggleSidebar()" title="${sidebarCollapsed?'Expandir':'Colapsar'}">
      ${sidebarCollapsed?'›':'‹'}
    </button>`;

  if (sidebarCollapsed) sidebar.classList.add('collapsed');
  else sidebar.classList.remove('collapsed');
}

function toggleSidebar() {
  sidebarCollapsed = !sidebarCollapsed;
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('collapsed', sidebarCollapsed);
    const btn = sidebar.querySelector('.sidebar-toggle');
    if (btn) btn.textContent = sidebarCollapsed ? '›' : '‹';
  }
}

/* ===== MODULE SWITCHER ACTIVE STATE ===== */
function updateModuleSwitcher(route) {
  document.querySelectorAll('.module-btn').forEach(btn => {
    const module = btn.dataset.module;
    btn.classList.toggle('active', route.startsWith(module));
  });
}

/* ===== NOTIFICATION BADGE ===== */
function updateNotifBadge() {
  const alerts = (Store().getState('alerts')||[]).filter(a=>a.status==='Nueva').length;
  const badge = document.getElementById('notif-badge');
  if (badge) {
    badge.textContent = alerts;
    badge.style.display = alerts > 0 ? 'flex' : 'none';
  }
}

/* ===== ROUTE HANDLER ===== */
function renderRoute(route) {
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;
  mainContent.innerHTML = '';
  mainContent.scrollTop = 0;

  renderSidebar(route);
  updateModuleSwitcher(route);
  updateNotifBadge();

  if (route === 'portal' || !route) {
    renderPortal(mainContent);
  } else if (route === 'erp' || route === 'erp/') {
    window.NPS.ERP?.renderDashboard(mainContent);
  } else if (route === 'erp/products') {
    window.NPS.ERP?.renderProducts(mainContent);
  } else if (route === 'erp/orders') {
    window.NPS.ERP?.renderOrders(mainContent);
  } else if (route === 'erp/customers') {
    window.NPS.ERP?.renderCustomers(mainContent);
  } else if (route === 'erp/store') {
    window.NPS.ERP?.renderStore(mainContent);
  } else if (route === 'erp/analytics') {
    window.NPS.ERP?.renderAnalytics(mainContent);
  } else if (route === 'lab' || route === 'lab/') {
    window.NPS.LAB?.renderTopology(mainContent);
  } else if (route === 'lab/topology') {
    window.NPS.LAB?.renderTopology(mainContent);
  } else if (route === 'lab/traffic') {
    window.NPS.LAB?.renderTrafficGenerator(mainContent);
  } else if (route === 'lab/experiments') {
    window.NPS.LAB?.renderExperiments(mainContent);
  } else if (route === 'lab/logs') {
    window.NPS.LAB?.renderLogs(mainContent);
  } else if (route === 'lab/dataset') {
    window.NPS.LAB?.renderDataset(mainContent);
  } else if (route === 'ai' || route === 'ai/') {
    window.NPS.AI?.renderFeatures(mainContent);
  } else if (route === 'ai/features') {
    window.NPS.AI?.renderFeatures(mainContent);
  } else if (route === 'ai/models') {
    window.NPS.AI?.renderModels(mainContent);
  } else if (route === 'ai/training') {
    window.NPS.AI?.renderTraining(mainContent);
  } else if (route === 'ai/comparison') {
    window.NPS.AI?.renderComparison(mainContent);
  } else if (route === 'sentinel' || route === 'sentinel/') {
    window.NPS.Sentinel?.renderMonitor(mainContent);
  } else if (route === 'sentinel/monitor') {
    window.NPS.Sentinel?.renderMonitor(mainContent);
  } else if (route === 'sentinel/detection') {
    window.NPS.Sentinel?.renderDetection(mainContent);
  } else if (route === 'sentinel/sessions') {
    window.NPS.Sentinel?.renderSessions(mainContent);
  } else if (route === 'sentinel/alerts') {
    window.NPS.Sentinel?.renderAlerts(mainContent);
  } else if (route === 'sentinel/reports') {
    window.NPS.Reports?.renderReports(mainContent);
  } else if (route === 'sentinel/settings') {
    window.NPS.Sentinel?.renderSettings(mainContent);
  } else {
    renderPortal(mainContent);
  }
}

/* ===== PORTAL ===== */
function renderPortal(container) {
  container.innerHTML = `
    <div id="portal-view" style="margin-left:0">
      <div class="portal-hero">
        <div class="text-xs font-semibold text-muted mb-3" style="letter-spacing:0.1em;text-transform:uppercase">Universidad Andina del Cusco · Ingeniería de Sistemas · 2026</div>
        <div class="portal-title">NetPuff Sentinel</div>
        <div class="portal-subtitle">Sistema de Detección de Tráfico Web Artificial y Bots<br>mediante Machine Learning en un Entorno de Red Corporativa Simulado</div>
      </div>
      <div class="portal-products">
        ${[
          {key:'erp',name:'Nexora ERP',desc:'Sistema ERP empresarial con tienda web, gestión de productos, pedidos y clientes.',color:'#2563eb',bg:'rgba(37,99,235,0.08)',route:'erp',statusLabel:'Activo',icon:`<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`},
          {key:'lab',name:'NetPuff LAB',desc:'Laboratorio experimental para configurar y simular escenarios de tráfico de red.',color:'#0d9488',bg:'rgba(13,148,136,0.08)',route:'lab',statusLabel:'Activo',icon:`<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#14b8a6" stroke-width="1.5"><path d="M9 3h6M9 3v6l-6 11a2 2 0 0 0 1.74 3h14.52a2 2 0 0 0 1.74-3L15 9V3"/></svg>`},
          {key:'ai',name:'NetPuff AI Engine',desc:'Motor de aprendizaje automático para extracción de características, entrenamiento y comparación de modelos.',color:'#7c3aed',bg:'rgba(124,58,237,0.08)',route:'ai',statusLabel:'Activo',icon:`<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="1.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`},
          {key:'sentinel',name:'NetPuff Sentinel',desc:'Sistema principal de detección y análisis de tráfico artificial mediante inferencia ilustrativa.',color:'#2563eb',bg:'rgba(37,99,235,0.08)',route:'sentinel',statusLabel:'Principal',icon:`<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`},
        ].map(p => `<div class="product-card" style="--product-border:${p.color}44;--product-color-a:${p.color}11;--product-color-b:transparent">
          <div class="product-icon-wrap" style="background:${p.bg}">${p.icon}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.desc}</div>
          <div class="product-status"><span class="status-dot green"></span><span class="env-item-status">${p.statusLabel}</span></div>
          <button class="product-open-btn" style="background:${p.color};color:white;border:none" onclick="NPS.Router.navigate('${p.route}')">Abrir →</button>
        </div>`).join('')}
      </div>
      <div class="env-status-panel">
        <div class="text-xs font-semibold text-muted mb-1" style="text-transform:uppercase;letter-spacing:0.08em">Estado del entorno experimental</div>
        <div class="env-status-items">
          ${[
            {name:'Servidor Apache (VM1)', status:'Simulado', dot:'green'},
            {name:'Generador Selenium (VM2)', status:'Simulado', dot:'green'},
            {name:'Generadores JMeter/Scrapy/curl (VM3)', status:'Simulado', dot:'green'},
            {name:'Motor de análisis NetPuff Sentinel', status:'Activo', dot:'green'},
            {name:'Base de datos simulada', status:'LocalStorage', dot:'green'},
          ].map(e=>`<div class="env-item"><span class="status-dot ${e.dot}"></span><span class="env-item-name">${e.name}</span><span class="env-item-status">${e.status}</span></div>`).join('')}
        </div>
      </div>
    </div>`;
}

/* ===== STORE EVENT RECORDER ===== */
function recordStoreEvent(eventType, data) {
  Store().emit('store:event:' + eventType, data);
}

/* ===== ANOMALY BANNER ===== */
function updateAnomalyBanner(data) {
  let banner = document.getElementById('anomaly-banner');
  if (!data?.running || (data.botPct || 0) < 20) {
    if (banner) banner.style.display = 'none';
    return;
  }
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'anomaly-banner';
    const nav = document.getElementById('topnav');
    if (nav) nav.insertAdjacentElement('afterend', banner);
  }
  const level = (data.botPct || 0) >= 60 ? 'critical' : (data.botPct || 0) >= 40 ? 'high' : 'warning';
  banner.className = `anomaly-banner ${level}`;
  banner.style.display = 'flex';
  const topTools = Object.entries(data.toolCounts || {}).filter(([,v]) => v > 0).sort((a,b) => b[1]-a[1]).map(([k]) => k).slice(0, 3).join(', ');
  banner.innerHTML = `
    <span class="status-dot red pulse" style="flex-shrink:0"></span>
    <div class="anomaly-banner-text">
      <strong>⚠ Tráfico artificial detectado en Nexora ERP:</strong>
      ${data.botPct}% de solicitudes son artificiales (${data.bot || 0} de ${data.total || 0})${topTools ? ` — Herramientas: ${topTools}` : ''}
    </div>
    <button class="anomaly-banner-action" onclick="NPS.Router.navigate('sentinel/monitor')">
      Analizar en Sentinel →
    </button>
    <button class="anomaly-banner-close" onclick="this.parentElement.style.display='none'">✕</button>
  `;
}

/* ===== CROSS-MODULE EVENTS ===== */
function wireCrossModuleEvents() {
  Store().on('store:order:created', (order) => {
    const sessions = Store().getState('sessions') || [];
    if (sessions.length > 0) {
      toast('Pedido registrado como evento de navegación para análisis experimental', 'info', 3000);
    }
  });

  Store().on('lab:traffic:live', (data) => {
    updateAnomalyBanner(data);
    try { if (window.NPS._pageHandlers?.analytics) window.NPS._pageHandlers.analytics(data); } catch(e) {}
    try { if (window.NPS._pageHandlers?.sentinel)  window.NPS._pageHandlers.sentinel(data);  } catch(e) {}
  });

  Store().on('lab:experiment:generated', (exp) => {
    updateNotifBadge();
  });

  Store().on('sentinel:analysis:complete', (analysis) => {
    Store().setState('webAnalytics', {
      totalSessions: analysis.totalSessions,
      humanSessions: analysis.humanSessions,
      botSessions: analysis.botSessions,
      timestamp: analysis.timestamp,
    });
    updateNotifBadge();
  });

  Store().on('ai:model:trained', (data) => {
    toast(`Modelo ${data.modelKey} actualizado`, 'success', 3000);
  });
}

/* ===== INIT ===== */
function init() {
  // Apply saved theme
  const theme = Store().getSetting('theme') || 'dark';
  applyTheme(theme);

  // Live traffic state
  window.NPS._pageHandlers = {};
  window.NPS._liveTraffic = { running: false };

  // Wire router
  Router().register('portal', renderRoute);
  ['erp','erp/products','erp/orders','erp/customers','erp/store','erp/analytics',
   'lab','lab/topology','lab/traffic','lab/experiments','lab/logs','lab/dataset',
   'ai','ai/features','ai/models','ai/training','ai/comparison',
   'sentinel','sentinel/monitor','sentinel/detection','sentinel/sessions','sentinel/alerts','sentinel/reports','sentinel/settings'
  ].forEach(r => Router().register(r, renderRoute));

  wireCrossModuleEvents();

  // Seed initial data if no sessions
  const sessions = Store().getState('sessions') || [];
  if (sessions.length === 0) {
    const initialSessions = window.NPS.Simulator?.generateSessions(1000, 0.5, 42, 'Tienda e-commerce');
    if (initialSessions) {
      Store().setState('sessions', initialSessions);
      Store().setState('logs', window.NPS.Simulator.generateLogs(initialSessions));
      Store().addExperiment({ id:1, name:'Experimento inicial', total:1000, humanRatio:0.5, seed:42, scenario:'Tienda e-commerce', date:new Date().toISOString(), sessionCount:1000, logCount:initialSessions.reduce((a,s)=>a+(s.requests||[]).length,0) });
    }
  }

  updateNotifBadge();
}

window.NPS.App = { toast, applyTheme, toggleTheme, toggleSidebar, updateNotifBadge, recordStoreEvent, updateAnomalyBanner, init };

// Bootstrap after DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
