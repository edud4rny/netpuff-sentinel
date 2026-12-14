/* ===== NETPUFF SENTINEL — LABORATORY MODULE ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Store = () => window.NPS.Store;
const Charts = () => window.NPS.Charts;
const Sim = () => window.NPS.Simulator;
const toast = (msg, type) => window.NPS.App && window.NPS.App.toast(msg, type);

let logPage = 1;
let logFilter = { search: '', method: 'ALL', status: 'ALL' };
let isGenerating = false;
let animationActive = true;
let flowIntervals = [];

/* ===== TOPOLOGY ===== */
function renderTopology(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff LAB</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Topología de Red</span></div>
        <h1 class="page-title">Topología del Entorno Experimental</h1>
      </div>
      <div class="flex gap-3">
        <button class="btn btn-secondary" onclick="NPS.LAB.toggleAnimation()">
          ${animationActive ? '⏸ Pausar animación' : '▶ Reanudar animación'}
        </button>
        <button class="btn btn-primary" onclick="NPS.Router.navigate('lab/traffic')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Generar tráfico al ERP
        </button>
      </div>
    </div>
    <div class="page-body">
      <div class="alert-box info mb-4">
        Esta topología representa el entorno experimental simulado. Las animaciones ilustran el flujo de solicitudes HTTP sintéticas y no representan tráfico de red real.
      </div>
      <div class="topology-container">
        <div class="topology-toolbar">
          <span class="text-xs text-muted">Subred: 192.168.100.0/24</span>
          <span class="status-dot green pulse"></span>
          <span class="text-xs text-muted">Simulando</span>
        </div>
        <svg id="topology-svg" width="100%" height="440" viewBox="0 0 900 440" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#3b82f6" opacity="0.6"/>
            </marker>
          </defs>
          <!-- Subnet background -->
          <rect x="60" y="60" width="780" height="320" rx="16" fill="rgba(37,99,235,0.04)" stroke="rgba(37,99,235,0.1)" stroke-width="1" stroke-dasharray="8 4"/>
          <text x="450" y="400" class="subnet-label" font-size="11" fill="#64748b" text-anchor="middle">Subred virtual: 192.168.100.0/24 — Entorno experimental simulado</text>

          <!-- HOST LAPTOP (top center) -->
          <g id="n-host" transform="translate(390,30)">
            <rect x="-52" y="-20" width="104" height="52" rx="8" class="node-box" fill="#0f2044" stroke="#3b82f6" stroke-width="1.5"/>
            <text x="0" y="4" class="node-label" fill="#f1f5f9" font-size="10" font-weight="600">💻 Host Físico</text>
            <text x="0" y="18" class="node-sublabel" fill="#64748b" font-size="9">VirtualBox / Equipo</text>
          </g>

          <!-- VSWITCH (center) -->
          <g id="n-switch" transform="translate(450,210)">
            <rect x="-60" y="-24" width="120" height="48" rx="8" class="node-box" fill="#0f2044" stroke="#0d9488" stroke-width="1.5"/>
            <text x="0" y="-4" class="node-label" fill="#f1f5f9" font-size="10" font-weight="600">⇄ Switch Virtual</text>
            <text x="0" y="12" class="node-sublabel" fill="#64748b" font-size="9">NAT / Bridge</text>
          </g>

          <!-- VM1: Apache (left) -->
          <g id="n-vm1" transform="translate(130,210)">
            <rect x="-70" y="-28" width="140" height="56" rx="8" class="node-box server" fill="#051a0a" stroke="#10b981" stroke-width="1.5"/>
            <text x="0" y="-6" class="node-label" fill="#10b981" font-size="10" font-weight="600">🖥 VM1: Apache</text>
            <text x="0" y="10" class="node-sublabel" fill="#64748b">192.168.100.10</text>
            <text x="0" y="22" class="node-sublabel" fill="#64748b">Puerto 80/443</text>
          </g>

          <!-- VM2: Selenium (upper right) -->
          <g id="n-vm2" transform="translate(680,130)">
            <rect x="-72" y="-28" width="144" height="56" rx="8" class="node-box" fill="#0f1626" stroke="#f59e0b" stroke-width="1.5"/>
            <text x="0" y="-6" class="node-label" fill="#f59e0b" font-size="10" font-weight="600">🤖 VM2: Selenium</text>
            <text x="0" y="10" class="node-sublabel" fill="#64748b">192.168.100.20</text>
            <text x="0" y="22" class="node-sublabel" fill="#64748b">Navegación humana sim.</text>
          </g>

          <!-- VM3: Bots (lower right) -->
          <g id="n-vm3" transform="translate(680,290)">
            <rect x="-72" y="-28" width="144" height="56" rx="8" class="node-box bot" fill="#1a0a05" stroke="#ef4444" stroke-width="1.5"/>
            <text x="0" y="-6" class="node-label" fill="#ef4444" font-size="10" font-weight="600">⚙ VM3: Bots</text>
            <text x="0" y="10" class="node-sublabel" fill="#64748b">192.168.100.30</text>
            <text x="0" y="22" class="node-sublabel" fill="#64748b">JMeter / Scrapy / curl</text>
          </g>

          <!-- Sentinel (left-bottom) -->
          <g id="n-sentinel" transform="translate(130,350)">
            <rect x="-72" y="-24" width="144" height="48" rx="8" class="node-box sentinel" fill="#061228" stroke="#2563eb" stroke-width="1.5"/>
            <text x="0" y="-4" class="node-label" fill="#3b82f6" font-size="10" font-weight="600">🛡 NetPuff Sentinel</text>
            <text x="0" y="12" class="node-sublabel" fill="#64748b">192.168.100.40</text>
          </g>

          <!-- Log Storage (center-bottom) -->
          <g id="n-logs" transform="translate(390,370)">
            <ellipse cx="0" cy="-14" rx="44" ry="12" fill="#0a1420" stroke="#94a3b8" stroke-width="1.2"/>
            <rect x="-44" y="-14" width="88" height="28" fill="#0a1420" stroke="#94a3b8" stroke-width="1.2"/>
            <ellipse cx="0" cy="14" rx="44" ry="12" fill="#0a1420" stroke="#94a3b8" stroke-width="1.2"/>
            <text x="0" y="4" class="node-label" fill="#94a3b8" font-size="9" font-weight="600">📄 Log Storage</text>
          </g>

          <!-- LINKS: host ↔ switch -->
          <line x1="450" y1="62" x2="450" y2="186" stroke="#3b82f6" stroke-width="1.5" stroke-opacity="0.5" marker-end="url(#arr)"/>

          <!-- switch ↔ VM1 -->
          <line x1="390" y1="210" x2="200" y2="210" stroke="#10b981" stroke-width="1.5" stroke-opacity="0.5" marker-end="url(#arr)"/>

          <!-- VM2 → switch (HTTP requests) -->
          <path id="link-vm2" d="M 608,130 Q 530,150 510,186" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-opacity="0.5" stroke-dasharray="6 4" marker-end="url(#arr)"/>

          <!-- VM3 → switch -->
          <path id="link-vm3" d="M 608,290 Q 530,270 510,234" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-opacity="0.5" stroke-dasharray="6 4" marker-end="url(#arr)"/>

          <!-- VM1 → Log Storage -->
          <path id="link-logs" d="M 200,222 Q 300,280 346,356" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-opacity="0.5" stroke-dasharray="4 3" marker-end="url(#arr)"/>

          <!-- Log Storage → Sentinel -->
          <line x1="346" y1="370" x2="202" y2="362" stroke="#2563eb" stroke-width="1.5" stroke-opacity="0.5" stroke-dasharray="4 3" marker-end="url(#arr)"/>

          <!-- Flow dots (animated) -->
          <circle id="dot1" class="flow-dot" r="5" fill="#f59e0b" opacity="0"/>
          <circle id="dot2" class="flow-dot" r="5" fill="#ef4444" opacity="0"/>
          <circle id="dot3" class="flow-dot" r="4" fill="#94a3b8" opacity="0"/>
          <circle id="dot4" class="flow-dot" r="4" fill="#2563eb" opacity="0"/>

          <animateMotion id="anim-dot1" begin="0s" dur="2.5s" repeatCount="indefinite" href="#dot1">
            <mpath href="#link-vm2"/>
          </animateMotion>
          <animateMotion id="anim-dot2" begin="1.2s" dur="2s" repeatCount="indefinite" href="#dot2">
            <mpath href="#link-vm3"/>
          </animateMotion>
          <animateMotion id="anim-dot3" begin="0.5s" dur="3s" repeatCount="indefinite" href="#dot3">
            <mpath href="#link-logs"/>
          </animateMotion>
        </svg>
        <div class="topology-legend">
          <div class="legend-node"><div class="legend-node-icon" style="background:rgba(37,99,235,0.1);color:#3b82f6">${icn.laptop}</div><div><div class="legend-node-name">Host Físico</div><div class="legend-node-role">Equipo con VirtualBox</div></div></div>
          <div class="legend-node"><div class="legend-node-icon" style="background:rgba(13,148,136,0.1);color:#14b8a6">${icn.server}</div><div><div class="legend-node-name">VM1: Servidor Web</div><div class="legend-node-ip">192.168.100.10</div><div class="legend-node-role">Apache HTTP</div></div></div>
          <div class="legend-node"><div class="legend-node-icon" style="background:rgba(245,158,11,0.1);color:#f59e0b">${icn.robot}</div><div><div class="legend-node-name">VM2: Selenium</div><div class="legend-node-ip">192.168.100.20</div><div class="legend-node-role">Navegación simulada</div></div></div>
          <div class="legend-node"><div class="legend-node-icon" style="background:rgba(239,68,68,0.1);color:#ef4444">${icn.terminal}</div><div><div class="legend-node-name">VM3: Generadores Bot</div><div class="legend-node-ip">192.168.100.30</div><div class="legend-node-role">JMeter / Scrapy / curl</div></div></div>
          <div class="legend-node"><div class="legend-node-icon" style="background:rgba(37,99,235,0.1);color:#3b82f6">${icn.shield}</div><div><div class="legend-node-name">NetPuff Sentinel</div><div class="legend-node-ip">192.168.100.40</div><div class="legend-node-role">Motor de análisis</div></div></div>
          <div class="legend-node"><div class="legend-node-icon" style="background:rgba(148,163,184,0.1);color:#94a3b8">${icn.db}</div><div><div class="legend-node-name">Log Storage</div><div class="legend-node-role">Registros Apache</div></div></div>
        </div>
      </div>
    </div>`;
}

function toggleAnimation() {
  animationActive = !animationActive;
  const dots = document.querySelectorAll('.flow-dot');
  dots.forEach(d => { d.style.opacity = animationActive ? '' : '0'; });
  document.querySelectorAll('animateMotion').forEach(a => {
    if (animationActive) a.beginElement();
    else a.endElement();
  });
  renderTopology(document.getElementById('main-content'));
}

/* ===== EXPERIMENTS ===== */
function renderExperiments(container) {
  const experiments = Store().getState('experiments') || [];
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff LAB</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Experimentos</span></div>
        <h1 class="page-title">Configuración de Experimentos</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="two-col">
        <div>
          <div class="card mb-5">
            <div class="card-header"><div class="card-title">Nuevo Experimento</div></div>
            <div class="form-group">
              <label class="form-label">Nombre del experimento</label>
              <input class="input" id="exp-name" value="Experimento ${experiments.length+1}" placeholder="Nombre descriptivo"/>
            </div>
            <div class="experiment-form-grid">
              <div class="form-group">
                <label class="form-label">Total de sesiones</label>
                <input class="input" id="exp-total" type="number" value="1000" min="10" max="5000" oninput="NPS.LAB.updatePreview()"/>
              </div>
              <div class="form-group">
                <label class="form-label">Semilla aleatoria</label>
                <input class="input" id="exp-seed" type="number" value="42"/>
              </div>
              <div class="form-group">
                <label class="form-label">Duración simulada (min)</label>
                <input class="input" id="exp-duration" type="number" value="60" min="5"/>
              </div>
              <div class="form-group">
                <label class="form-label">Escenario</label>
                <select class="input" id="exp-scenario">
                  <option>Tienda e-commerce</option>
                  <option>Portal corporativo</option>
                  <option>Blog</option>
                  <option>API pública</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Proporción de navegación humana simulada: <strong id="exp-ratio-label">50%</strong></label>
              <input type="range" class="range-input" id="exp-ratio" min="0" max="100" value="50" oninput="NPS.LAB.updateRatio(this.value)"/>
            </div>
            <div class="session-preview mt-4" id="exp-preview">
              <div class="preview-stat"><div class="preview-stat-label">Humana simulada</div><div class="preview-stat-value text-green" id="prev-human">500</div></div>
              <div class="preview-stat"><div class="preview-stat-label">Bot/Artificial</div><div class="preview-stat-value text-red" id="prev-bot">500</div></div>
              <div class="preview-stat"><div class="preview-stat-label">Registros estimados</div><div class="preview-stat-value" id="prev-logs">~15,000</div></div>
            </div>
            <div id="gen-progress-area" class="hidden mt-4">
              <div class="gen-progress">
                <div class="gen-progress-label"><span>Generando experimento...</span><span id="gen-pct">0%</span></div>
                <div class="progress-bar"><div class="progress-fill" id="gen-bar" style="width:0%"></div></div>
                <div class="gen-log" id="gen-log"></div>
              </div>
            </div>
            <div class="mt-5">
              <button class="btn btn-teal w-full" id="gen-btn" onclick="NPS.LAB.generateExperiment()">
                ${icn.flask} Generar experimento
              </button>
            </div>
          </div>
        </div>
        <div>
          <div class="card">
            <div class="card-header"><div class="card-title">Experimentos recientes</div></div>
            ${experiments.length === 0 ? '<div class="empty-state"><div class="empty-title">Sin experimentos</div><div class="empty-desc">Configure y genere su primer experimento</div></div>' :
              experiments.map(e => `<div class="exp-history-item">
                <div class="exp-num">${icn.flask}</div>
                <div class="exp-info">
                  <div class="exp-name">${e.name}</div>
                  <div class="exp-meta">${new Date(e.date).toLocaleString('es-PE')} · ${e.scenario}</div>
                </div>
                <div class="exp-stats">
                  <div>${e.total} sesiones</div>
                  <div>${Math.round(e.humanRatio*100)}% humana sim.</div>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

function updateRatio(v) {
  const ratioLabel = document.getElementById('exp-ratio-label');
  if (ratioLabel) ratioLabel.textContent = `${v}%`;
  updatePreview();
}

function updatePreview() {
  const total = parseInt(document.getElementById('exp-total')?.value) || 1000;
  const ratio = parseInt(document.getElementById('exp-ratio')?.value || 50) / 100;
  const human = Math.round(total * ratio);
  const bot = total - human;
  const hEl = document.getElementById('prev-human'); if (hEl) hEl.textContent = human;
  const bEl = document.getElementById('prev-bot'); if (bEl) bEl.textContent = bot;
  const lEl = document.getElementById('prev-logs'); if (lEl) lEl.textContent = `~${(total * 15).toLocaleString('es-PE')}`;
}

async function generateExperiment() {
  if (isGenerating) return;
  isGenerating = true;
  const btn = document.getElementById('gen-btn');
  if (btn) btn.disabled = true;
  const progressArea = document.getElementById('gen-progress-area');
  if (progressArea) progressArea.classList.remove('hidden');

  const name = document.getElementById('exp-name')?.value || 'Experimento';
  const total = parseInt(document.getElementById('exp-total')?.value) || 1000;
  const ratio = parseInt(document.getElementById('exp-ratio')?.value || 50) / 100;
  const seed = parseInt(document.getElementById('exp-seed')?.value) || 42;
  const scenario = document.getElementById('exp-scenario')?.value || 'Tienda e-commerce';

  const steps = [
    'Inicializando generador PRNG (semilla: ' + seed + ')...',
    'Generando perfiles de sesión...',
    `Simulando ${Math.round(total*ratio)} sesiones de navegación humana (Selenium)...`,
    `Simulando ${Math.round(total*(1-ratio))} sesiones artificiales (JMeter/Scrapy/curl)...`,
    'Generando registros HTTP sintéticos...',
    'Calculando características de sesión...',
    'Ejecutando inferencia ilustrativa...',
    'Guardando experimento...',
  ];

  const logEl = document.getElementById('gen-log');
  const barEl = document.getElementById('gen-bar');
  const pctEl = document.getElementById('gen-pct');

  for (let i = 0; i < steps.length; i++) {
    await sleep(300 + Math.random() * 400);
    const pct = Math.round(((i+1) / steps.length) * 100);
    if (barEl) barEl.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    if (logEl) logEl.innerHTML += `<div class="text-xs text-muted font-mono">[${new Date().toLocaleTimeString()}] ${steps[i]}</div>`;
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }

  const sessions = Sim().generateSessions(total, ratio, seed, scenario);
  const logs = Sim().generateLogs(sessions);

  Store().setState('sessions', sessions);
  Store().setState('logs', logs);

  const exp = { id: Date.now(), name, total, humanRatio: ratio, seed, scenario, date: new Date().toISOString(), sessionCount: sessions.length, logCount: logs.length };
  Store().addExperiment(exp);

  isGenerating = false;
  if (btn) btn.disabled = false;
  if (progressArea) progressArea.classList.add('hidden');

  toast(`Experimento "${name}" generado: ${sessions.length} sesiones, ${logs.length} registros`, 'success');
  renderExperiments(document.getElementById('main-content'));
}

/* ===== LOGS ===== */
function renderLogs(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff LAB</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Registros HTTP</span></div>
        <h1 class="page-title">Visor de Registros HTTP</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="card mb-4">
        <div class="filter-bar">
          <div class="search-input-wrap" style="flex:1">
            <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input class="input" placeholder="Buscar IP, ruta, User-Agent..." oninput="NPS.LAB.filterLogs('search',this.value)"/>
          </div>
          <select class="input" style="width:120px" onchange="NPS.LAB.filterLogs('method',this.value)">
            <option value="ALL">Método: Todos</option>
            ${['GET','POST','PUT','DELETE'].map(m=>`<option value="${m}">${m}</option>`).join('')}
          </select>
          <select class="input" style="width:140px" onchange="NPS.LAB.filterLogs('status',this.value)">
            <option value="ALL">Estado: Todos</option>
            <option value="2xx">2xx Exitoso</option>
            <option value="3xx">3xx Redirección</option>
            <option value="4xx">4xx Error cliente</option>
            <option value="5xx">5xx Error servidor</option>
          </select>
          <button class="btn btn-secondary" onclick="NPS.LAB.exportLogs('csv')">↓ CSV</button>
          <button class="btn btn-secondary" onclick="NPS.LAB.exportLogs('json')">↓ JSON</button>
        </div>
      </div>
      <div class="terminal-container">
        <div class="terminal-header">
          <div class="terminal-dots"><div class="terminal-dot red"></div><div class="terminal-dot yellow"></div><div class="terminal-dot green"></div></div>
          <div class="terminal-title">Apache Combined Log — Datos Sintéticos</div>
          <span class="text-xs" style="color:#8b949e" id="log-count-label">Cargando...</span>
        </div>
        <div class="terminal-body" id="log-terminal"></div>
      </div>
      <div class="flex items-center justify-between mt-4">
        <span class="text-xs text-muted" id="log-info"></span>
        <div class="pagination" id="log-pagination"></div>
      </div>
    </div>`;
  renderLogRows();
}

function getFilteredLogs() {
  let logs = Store().getState('logs') || [];
  if (logFilter.search) {
    const q = logFilter.search.toLowerCase();
    logs = logs.filter(l => l.ip.includes(q) || l.path.toLowerCase().includes(q) || l.ua.toLowerCase().includes(q));
  }
  if (logFilter.method !== 'ALL') logs = logs.filter(l => l.method === logFilter.method);
  if (logFilter.status !== 'ALL') {
    const prefix = parseInt(logFilter.status[0]);
    logs = logs.filter(l => Math.floor(l.status/100) === prefix);
  }
  return logs;
}

function renderLogRows() {
  const logs = getFilteredLogs();
  const perPage = 50;
  const totalPages = Math.max(1, Math.ceil(logs.length / perPage));
  if (logPage > totalPages) logPage = 1;
  const pageLogs = logs.slice((logPage-1)*perPage, logPage*perPage);

  const terminal = document.getElementById('log-terminal');
  if (terminal) {
    terminal.innerHTML = pageLogs.map(l => {
      const sc = Math.floor(l.status/100);
      const statusClass = `s${sc}xx`;
      const methodClass = l.method;
      return `<div class="log-line">
        <span class="log-ts">${l.ts_formatted.substring(0,20)}</span>
        <span class="log-ip">${l.ip}</span>
        <span class="log-method ${methodClass}">${l.method}</span>
        <span class="log-path">${l.path}</span>
        <span class="log-status ${statusClass}">${l.status}</span>
        <span class="log-bytes">${l.bytes}b</span>
        <span class="log-ua">"${l.ua.substring(0,60)}"</span>
      </div>`;
    }).join('') || '<div class="log-line"><span class="log-ts">Sin registros</span></div>';
  }

  const countEl = document.getElementById('log-count-label');
  if (countEl) countEl.textContent = `${logs.length} registros`;

  const infoEl = document.getElementById('log-info');
  if (infoEl) infoEl.textContent = `Página ${logPage} / ${totalPages} — ${pageLogs.length} de ${logs.length} registros`;

  const pagEl = document.getElementById('log-pagination');
  if (pagEl) {
    const btns = [];
    btns.push(`<button class="page-btn" onclick="NPS.LAB.setLogPage(${logPage-1})" ${logPage===1?'disabled':''}>‹</button>`);
    const range = Array.from({length: Math.min(5, totalPages)}, (_,i) => Math.max(1, Math.min(totalPages-4, logPage-2)) + i);
    range.forEach(p => btns.push(`<button class="page-btn ${p===logPage?'active':''}" onclick="NPS.LAB.setLogPage(${p})">${p}</button>`));
    btns.push(`<button class="page-btn" onclick="NPS.LAB.setLogPage(${logPage+1})" ${logPage===totalPages?'disabled':''}>›</button>`);
    pagEl.innerHTML = btns.join('');
  }
}

function filterLogs(key, value) {
  logFilter[key] = value;
  logPage = 1;
  renderLogRows();
}

function setLogPage(p) {
  const logs = getFilteredLogs();
  const totalPages = Math.max(1, Math.ceil(logs.length / 50));
  logPage = Math.max(1, Math.min(p, totalPages));
  renderLogRows();
}

function exportLogs(format) {
  const logs = getFilteredLogs();
  if (logs.length === 0) { toast('No hay registros para exportar', 'warning'); return; }
  if (format === 'csv') {
    const headers = 'timestamp,ip,method,path,status,bytes,user_agent,session_id,session_type\n';
    const rows = logs.map(l => `"${l.ts_formatted}","${l.ip}","${l.method}","${l.path}",${l.status},${l.bytes},"${l.ua.replace(/"/g,'""')}","${l.sessionId}","${l.sessionType}"`).join('\n');
    downloadBlob(headers + rows, 'netpuff-logs.csv', 'text/csv');
  } else {
    downloadBlob(JSON.stringify({ meta: {exported: new Date().toISOString(), type:'DATOS_SIMULADOS', count: logs.length}, logs }, null, 2), 'netpuff-logs.json', 'application/json');
  }
  toast(`${logs.length} registros exportados`, 'success');
}

/* ===== DATASET ===== */
function renderDataset(container) {
  const sessions = Store().getState('sessions') || [];
  const logs = Store().getState('logs') || [];
  const humanSessions = sessions.filter(s => s.label === 0);
  const botSessions = sessions.filter(s => s.label === 1);

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff LAB</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Dataset</span></div>
        <h1 class="page-title">Gestión del Conjunto de Datos</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="kpi-grid mb-6">
        <div class="kpi-card"><div class="kpi-label">Total solicitudes</div><div class="kpi-value">${logs.length.toLocaleString('es-PE')}</div></div>
        <div class="kpi-card"><div class="kpi-label">Total sesiones</div><div class="kpi-value">${sessions.length}</div></div>
        <div class="kpi-card" style="--kpi-color:var(--color-green)"><div class="kpi-label">Humana simulada</div><div class="kpi-value text-green">${humanSessions.length}</div></div>
        <div class="kpi-card" style="--kpi-color:var(--color-red)"><div class="kpi-label">Bot/Artificial</div><div class="kpi-value text-red">${botSessions.length}</div></div>
      </div>
      <div class="two-col mb-6">
        <div class="card">
          <div class="card-title mb-3">Distribución de clases</div>
          <div id="ds-donut" class="flex justify-center"></div>
          <div class="chart-legend justify-center mt-3">
            <div class="legend-item"><div class="legend-dot" style="background:#10b981"></div>Humana simulada (${humanSessions.length})</div>
            <div class="legend-item"><div class="legend-dot" style="background:#ef4444"></div>Bot/Artificial (${botSessions.length})</div>
          </div>
        </div>
        <div class="card">
          <div class="card-title mb-4">Particiones del Dataset</div>
          <div class="partition-row">
            <div class="partition-name text-sm font-medium" style="color:var(--color-electric-light)">Entrenamiento</div>
            <input class="input input-sm partition-input" id="part-train" type="number" value="70" min="1" max="98" oninput="NPS.LAB.updatePartitions()"/>
            <div class="partition-bar"><div class="progress-bar"><div class="progress-fill" id="bar-train" style="width:70%"></div></div></div>
            <div class="partition-count" id="cnt-train">${Math.round(sessions.length*0.7)}</div>
          </div>
          <div class="partition-row">
            <div class="partition-name text-sm font-medium" style="color:var(--color-teal-light)">Validación</div>
            <input class="input input-sm partition-input" id="part-val" type="number" value="15" min="1" max="98" oninput="NPS.LAB.updatePartitions()"/>
            <div class="partition-bar"><div class="progress-bar"><div class="progress-fill teal" id="bar-val" style="width:15%"></div></div></div>
            <div class="partition-count" id="cnt-val">${Math.round(sessions.length*0.15)}</div>
          </div>
          <div class="partition-row">
            <div class="partition-name text-sm font-medium" style="color:var(--color-green)">Prueba</div>
            <input class="input input-sm partition-input" id="part-test" type="number" value="15" min="1" max="98" oninput="NPS.LAB.updatePartitions()"/>
            <div class="partition-bar"><div class="progress-bar"><div class="progress-fill green" id="bar-test" style="width:15%"></div></div></div>
            <div class="partition-count" id="cnt-test">${Math.round(sessions.length*0.15)}</div>
          </div>
          <div id="partition-warning" class="hidden alert-box warning mt-3 text-xs">Las particiones no suman 100%</div>
          <div class="mt-4 text-xs text-muted">Las particiones no comparten datos entre sí para evitar fugas de información.</div>
        </div>
      </div>
      <div class="card">
        <div class="card-title mb-4">Pipeline de procesamiento</div>
        <div id="pipeline-steps">
          ${['Recolección de datos','Filtrado y limpieza','Extracción de características','Partición del dataset'].map((s,i) => `
            <div class="pipeline-step ${sessions.length>0?'done':'pending'}">
              <div class="step-icon ${sessions.length>0?'done':'pending'}">${sessions.length>0?'✓':i+1}</div>
              <div class="step-label">${s}</div>
              ${sessions.length>0?'<span class="badge badge-green text-xs">Completado</span>':'<span class="badge badge-gray text-xs">Pendiente</span>'}
            </div>`).join('')}
        </div>
        <div class="mt-4">
          <button class="btn btn-primary" onclick="NPS.LAB.prepareDataset()" ${sessions.length===0?'disabled':''}>
            Preparar dataset para AI Engine →
          </button>
        </div>
      </div>
    </div>`;

  setTimeout(() => {
    const donutEl = document.getElementById('ds-donut');
    if (donutEl && sessions.length > 0) {
      Charts().DonutChart(donutEl, [
        {label:'Humana simulada', value: humanSessions.length, color:'#10b981'},
        {label:'Bot/Artificial', value: botSessions.length, color:'#ef4444'},
      ], { size: 160, centerValue: sessions.length, centerLabel: 'sesiones' });
    }
  }, 50);
}

function updatePartitions() {
  const train = parseInt(document.getElementById('part-train')?.value) || 70;
  const val = parseInt(document.getElementById('part-val')?.value) || 15;
  const test = parseInt(document.getElementById('part-test')?.value) || 15;
  const sum = train + val + test;
  const warn = document.getElementById('partition-warning');
  if (warn) warn.classList.toggle('hidden', sum === 100);
  const sessions = Store().getState('sessions') || [];
  const n = sessions.length;
  const trainBar = document.getElementById('bar-train'); if (trainBar) trainBar.style.width = (train/100*100)+'%';
  const valBar = document.getElementById('bar-val'); if (valBar) valBar.style.width = (val/100*100)+'%';
  const testBar = document.getElementById('bar-test'); if (testBar) testBar.style.width = (test/100*100)+'%';
  const cnt = {train: document.getElementById('cnt-train'), val: document.getElementById('cnt-val'), test: document.getElementById('cnt-test')};
  if (cnt.train) cnt.train.textContent = Math.round(n*train/100);
  if (cnt.val) cnt.val.textContent = Math.round(n*val/100);
  if (cnt.test) cnt.test.textContent = Math.round(n*test/100);
}

function prepareDataset() {
  const sessions = Store().getState('sessions') || [];
  if (sessions.length === 0) { toast('Genere un experimento primero', 'warning'); return; }
  toast('Dataset preparado para AI Engine. Vaya al módulo AI Engine para continuar.', 'success');
  Store().emit('lab:dataset:ready', { count: sessions.length });
}

/* ===== TRAFFIC GENERATOR ===== */
let trafficInterval = null;
let trafficRunning = false;
let trafficPaused = false;
let trafficStats = { total:0, human:0, bot:0, startTime:0, sessionsBuf:[], logsBuf:[], logIdx:0, durationMs:0 };

function renderTrafficGenerator(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff LAB</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Generador de Tráfico</span></div>
        <h1 class="page-title">Generador de Tráfico en Vivo</h1>
      </div>
      <div class="section-actions">
        <span id="traf-status-dot" class="status-dot gray"></span>
        <span id="traf-status-label" class="text-xs text-muted">Detenido</span>
      </div>
    </div>
    <div class="page-body">
      <div class="alert-box info mb-4" style="font-size:0.8rem">
        Esta herramienta <strong>simula</strong> el envío de tráfico al servidor Apache del ERP (Nexora) dentro del entorno experimental.
        Las solicitudes son sintéticas — no se realiza ninguna conexión de red real.
      </div>

      <!-- CONFIG -->
      <div class="card mb-4" id="traf-config-card">
        <div class="card-header"><div class="card-title">Configuración del ataque simulado</div></div>
        <div class="traf-config-grid">
          <div class="form-group">
            <label class="form-label">Tipo de tráfico</label>
            <select class="input" id="traf-type">
              <option value="mixed">Mixto (humano + bot)</option>
              <option value="human">Solo navegación humana simulada (Selenium)</option>
              <option value="bot">Solo tráfico artificial (JMeter / Scrapy / curl)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Herramienta bot</label>
            <select class="input" id="traf-tool">
              <option value="random">Aleatorio (JMeter + Scrapy + curl)</option>
              <option value="jmeter">JMeter</option>
              <option value="scrapy">Scrapy</option>
              <option value="curl">curl</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Intensidad: <strong id="traf-rps-label">15 req/s</strong></label>
            <input type="range" class="range-input" id="traf-rps" min="2" max="80" value="15"
              oninput="document.getElementById('traf-rps-label').textContent=this.value+' req/s'"/>
          </div>
          <div class="form-group">
            <label class="form-label">Sesiones totales</label>
            <input class="input" id="traf-sessions" type="number" value="200" min="10" max="2000"/>
          </div>
          <div class="form-group">
            <label class="form-label">Proporción humana simulada: <strong id="traf-ratio-label">40%</strong></label>
            <input type="range" class="range-input" id="traf-ratio" min="0" max="100" value="40"
              oninput="document.getElementById('traf-ratio-label').textContent=this.value+'%'"/>
          </div>
          <div class="form-group">
            <label class="form-label">Semilla aleatoria</label>
            <input class="input" id="traf-seed" type="number" value="99"/>
          </div>
        </div>
        <div class="mt-5 flex gap-3">
          <button class="btn btn-primary btn-lg" id="traf-start-btn" onclick="NPS.LAB.startTraffic()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Iniciar simulación
          </button>
          <button class="btn btn-secondary btn-lg hidden" id="traf-pause-btn" onclick="NPS.LAB.pauseTraffic()">⏸ Pausar</button>
          <button class="btn btn-secondary btn-lg hidden" id="traf-stop-btn" onclick="NPS.LAB.stopTraffic()">■ Detener</button>
        </div>
      </div>

      <!-- STATS BAR -->
      <div class="traf-stats-bar mb-4">
        <div class="traf-stat-card">
          <div class="traf-stat-label">Total solicitudes</div>
          <div class="traf-stat-value" id="ts-total">0</div>
        </div>
        <div class="traf-stat-card human">
          <div class="traf-stat-label">Humana simulada</div>
          <div class="traf-stat-value text-green" id="ts-human">0</div>
        </div>
        <div class="traf-stat-card bot">
          <div class="traf-stat-label">Bot / Artificial</div>
          <div class="traf-stat-value text-red" id="ts-bot">0</div>
        </div>
        <div class="traf-stat-card">
          <div class="traf-stat-label">Velocidad actual</div>
          <div class="traf-stat-value" id="ts-rps">— req/s</div>
        </div>
        <div class="traf-stat-card">
          <div class="traf-stat-label">Sesiones generadas</div>
          <div class="traf-stat-value" id="ts-sessions">0</div>
        </div>
      </div>

      <!-- PROGRESS -->
      <div class="card mb-4" id="traf-progress-card" style="display:none">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-muted">Progreso de envío</span>
          <span class="text-xs text-muted" id="traf-pct-label">0%</span>
        </div>
        <div class="progress-bar" style="height:8px">
          <div class="progress-fill" id="traf-progress-fill" style="width:0%;transition:width 0.3s"></div>
        </div>
        <div class="flex items-center justify-between mt-2">
          <span class="text-xs text-muted" id="traf-elapsed">Tiempo transcurrido: 0s</span>
          <span class="text-xs text-muted" id="traf-remaining">Enviando...</span>
        </div>
      </div>

      <!-- SPLIT PANEL -->
      <div class="traf-split-panel">
        <!-- MINI TOPOLOGY -->
        <div class="card traf-topology-card">
          <div class="card-title mb-3">Flujo de tráfico</div>
          <svg id="traf-svg" viewBox="0 0 320 380" width="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="tarr" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#3b82f6" opacity="0.5"/>
              </marker>
              <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <!-- Subnet bg -->
            <rect x="10" y="10" width="300" height="360" rx="12" fill="rgba(37,99,235,0.03)" stroke="rgba(37,99,235,0.08)" stroke-width="1" stroke-dasharray="6 3"/>

            <!-- Apache ERP -->
            <g id="tn-apache" transform="translate(160,60)">
              <rect x="-60" y="-24" width="120" height="48" rx="8" fill="#051a0a" stroke="#10b981" stroke-width="1.5"/>
              <text x="0" y="-5" fill="#10b981" font-size="9" font-weight="600" text-anchor="middle">🖥 VM1: Apache ERP</text>
              <text x="0" y="10" fill="#64748b" font-size="8" text-anchor="middle">192.168.100.10 : 80</text>
            </g>
            <!-- Switch -->
            <g id="tn-switch" transform="translate(160,180)">
              <rect x="-48" y="-20" width="96" height="40" rx="8" fill="#0f2044" stroke="#0d9488" stroke-width="1.5"/>
              <text x="0" y="-2" fill="#f1f5f9" font-size="9" font-weight="600" text-anchor="middle">⇄ Switch Virtual</text>
              <text x="0" y="12" fill="#64748b" font-size="8" text-anchor="middle">192.168.100.0/24</text>
            </g>
            <!-- VM2 Selenium -->
            <g id="tn-vm2" transform="translate(70,290)">
              <rect x="-52" y="-24" width="104" height="48" rx="8" fill="#0f1626" stroke="#f59e0b" stroke-width="1.5"/>
              <text x="0" y="-5" fill="#f59e0b" font-size="9" font-weight="600" text-anchor="middle">🤖 VM2: Selenium</text>
              <text x="0" y="10" fill="#64748b" font-size="8" text-anchor="middle">.100.20 — Humana sim.</text>
            </g>
            <!-- VM3 Bots -->
            <g id="tn-vm3" transform="translate(255,290)">
              <rect x="-52" y="-24" width="104" height="48" rx="8" fill="#1a0a05" stroke="#ef4444" stroke-width="1.5"/>
              <text x="0" y="-5" fill="#ef4444" font-size="9" font-weight="600" text-anchor="middle">⚙ VM3: Bots</text>
              <text x="0" y="10" fill="#64748b" font-size="8" text-anchor="middle">.100.30 — JMeter/etc</text>
            </g>
            <!-- Links -->
            <line x1="160" y1="84" x2="160" y2="160" stroke="#10b981" stroke-width="1.2" stroke-opacity="0.4" marker-end="url(#tarr)"/>
            <path id="tl-vm2" d="M 70,266 Q 100,220 128,196" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-opacity="0.4" stroke-dasharray="5 3" marker-end="url(#tarr)"/>
            <path id="tl-vm3" d="M 255,266 Q 220,225 193,196" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-opacity="0.4" stroke-dasharray="5 3" marker-end="url(#tarr)"/>
            <!-- Flow dots (animated via JS) -->
            <circle id="td1" r="5" fill="#f59e0b" opacity="0"/>
            <circle id="td2" r="5" fill="#ef4444" opacity="0"/>
            <circle id="td3" r="4" fill="#f59e0b" opacity="0"/>
            <circle id="td4" r="4" fill="#ef4444" opacity="0"/>
          </svg>
          <!-- Tool badges -->
          <div class="traf-tool-badges" id="traf-tool-badges">
            <div class="tool-badge human">
              <span class="tool-badge-dot"></span>
              <span>Selenium</span>
              <span class="tool-badge-count" id="badge-selenium">0</span>
            </div>
            <div class="tool-badge bot">
              <span class="tool-badge-dot red"></span>
              <span>JMeter</span>
              <span class="tool-badge-count" id="badge-jmeter">0</span>
            </div>
            <div class="tool-badge bot">
              <span class="tool-badge-dot orange"></span>
              <span>Scrapy</span>
              <span class="tool-badge-count" id="badge-scrapy">0</span>
            </div>
            <div class="tool-badge bot">
              <span class="tool-badge-dot purple"></span>
              <span>curl</span>
              <span class="tool-badge-count" id="badge-curl">0</span>
            </div>
          </div>
        </div>

        <!-- LIVE TERMINAL -->
        <div class="card traf-terminal-card">
          <div class="terminal-header">
            <div class="terminal-dots">
              <div class="terminal-dot red"></div>
              <div class="terminal-dot yellow"></div>
              <div class="terminal-dot" id="traf-term-dot" style="background:#374151"></div>
            </div>
            <div class="terminal-title">Flujo de solicitudes en vivo — Datos sintéticos</div>
            <div class="flex items-center gap-2">
              <span class="text-xs" style="color:#8b949e" id="traf-log-count">0 solicitudes</span>
              <button class="btn btn-secondary" style="padding:2px 8px;font-size:0.7rem" onclick="NPS.LAB.clearTrafficTerminal()">Limpiar</button>
            </div>
          </div>
          <div class="terminal-body" id="traf-terminal" style="height:420px;overflow-y:auto;font-size:0.72rem"></div>
        </div>
      </div>

      <!-- FINISH PANEL -->
      <div class="card mt-4 hidden" id="traf-finish-card">
        <div class="card-header">
          <div class="card-title text-green">✓ Simulación completada</div>
        </div>
        <div class="text-sm text-muted mb-4" id="traf-finish-summary"></div>
        <div class="flex gap-3">
          <button class="btn btn-primary" onclick="NPS.Router.navigate('sentinel/detection')">
            Ir a Sentinel → Analizar tráfico
          </button>
          <button class="btn btn-secondary" onclick="NPS.Router.navigate('lab/logs')">
            Ver registros HTTP
          </button>
        </div>
      </div>
    </div>`;
}

/* Animated SVG dots for the mini topology */
let _dotAnimFrame = null;
let _dotPhase = 0;

function _animateDots(running) {
  if (_dotAnimFrame) cancelAnimationFrame(_dotAnimFrame);
  if (!running) {
    ['td1','td2','td3','td4'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('opacity','0');
    });
    return;
  }
  const paths = {
    'td1': [{x:70,y:266},{x:100,y:220},{x:128,y:196},{x:160,y:180}],
    'td2': [{x:255,y:266},{x:220,y:225},{x:193,y:196},{x:160,y:180}],
    'td3': [{x:70,y:266},{x:90,y:230},{x:130,y:200},{x:160,y:180}],
    'td4': [{x:255,y:266},{x:230,y:230},{x:200,y:200},{x:160,y:180}],
  };
  const offsets = {td1:0, td2:0.25, td3:0.5, td4:0.75};

  function lerp(a,b,t) { return a + (b-a)*t; }
  function pointAlongPath(pts, t) {
    const seg = Math.min(pts.length-2, Math.floor(t*(pts.length-1)));
    const lt = (t*(pts.length-1)) - seg;
    return { x: lerp(pts[seg].x, pts[seg+1].x, lt), y: lerp(pts[seg].y, pts[seg+1].y, lt) };
  }

  let last = performance.now();
  function step(now) {
    const dt = (now - last) / 1000;
    last = now;
    _dotPhase = (_dotPhase + dt * 0.6) % 1;
    for (const [id, pts] of Object.entries(paths)) {
      const el = document.getElementById(id);
      if (!el) continue;
      const t = (_dotPhase + offsets[id]) % 1;
      const pt = pointAlongPath(pts, t);
      el.setAttribute('cx', pt.x);
      el.setAttribute('cy', pt.y);
      el.setAttribute('opacity', t < 0.9 ? '1' : String(1 - (t-0.9)*10));
    }
    if (trafficRunning && !trafficPaused) _dotAnimFrame = requestAnimationFrame(step);
    else {
      ['td1','td2','td3','td4'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('opacity','0');
      });
    }
  }
  _dotAnimFrame = requestAnimationFrame(step);
}

function startTraffic() {
  if (trafficRunning) return;
  const type    = document.getElementById('traf-type')?.value || 'mixed';
  const tool    = document.getElementById('traf-tool')?.value || 'random';
  const rps     = parseInt(document.getElementById('traf-rps')?.value) || 15;
  const nSess   = Math.min(2000, parseInt(document.getElementById('traf-sessions')?.value) || 200);
  const ratio   = parseInt(document.getElementById('traf-ratio')?.value || 40) / 100;
  const seed    = parseInt(document.getElementById('traf-seed')?.value) || 99;

  // Adjust human ratio based on type
  const humanRatio = type === 'human' ? 1.0 : type === 'bot' ? 0.0 : ratio;

  toast('Generando sesiones sintéticas...', 'info', 2000);

  // Generate sessions + logs
  const sessions = Sim().generateSessions(nSess, humanRatio, seed, 'Tienda e-commerce');
  const logs = Sim().generateLogs(sessions);

  // Merge with existing
  const existingSessions = Store().getState('sessions') || [];
  const existingLogs = Store().getState('logs') || [];
  const mergedSessions = [...existingSessions, ...sessions];
  const mergedLogs = [...existingLogs, ...logs].sort((a,b)=>a.timestamp-b.timestamp);
  Store().setState('sessions', mergedSessions);
  Store().setState('logs', mergedLogs);

  // Store locally for streaming
  trafficStats = { total:0, human:0, bot:0, startTime:Date.now(), sessionsBuf:sessions, logsBuf:logs, logIdx:0, durationMs:0, toolCounts:{selenium:0,jmeter:0,scrapy:0,curl:0} };

  trafficRunning = true;
  trafficPaused  = false;

  // UI
  _setBtn('traf-start-btn','hidden');
  _setBtn('traf-pause-btn','');
  _setBtn('traf-stop-btn','');
  const pc = document.getElementById('traf-progress-card');
  if (pc) pc.style.display = '';
  const fc = document.getElementById('traf-finish-card');
  if (fc) fc.classList.add('hidden');
  _setStatusDot('green','Generando tráfico...');
  const termDot = document.getElementById('traf-term-dot');
  if (termDot) termDot.style.background = '#10b981';

  // Animation
  _animateDots(true);

  // Stream logs
  const intervalMs = Math.max(20, Math.round(1000 / rps));
  let batchAcc = 0;
  trafficInterval = setInterval(() => {
    if (trafficPaused) return;
    if (trafficStats.logIdx >= logs.length) {
      _finishTraffic(sessions, logs);
      return;
    }
    // Emit one log entry
    const log = logs[trafficStats.logIdx++];
    const session = sessions.find(s => s.id === log.sessionId);
    trafficStats.total++;
    if (session?.type === 'human') trafficStats.human++;
    else trafficStats.bot++;
    if (session) {
      const toolName = session.tool || 'jmeter';
      const badgeEl = document.getElementById(`badge-${toolName}`);
      if (badgeEl) badgeEl.textContent = parseInt(badgeEl.textContent || 0) + 1;
    }

    // Append to terminal
    _appendLogLine(log, session);

    // Track tool counts
    const toolName = session?.tool || 'jmeter';
    if (trafficStats.toolCounts[toolName] !== undefined) trafficStats.toolCounts[toolName]++;

    // Update stats and emit live event every 5 entries
    batchAcc++;
    if (batchAcc % 5 === 0 || trafficStats.logIdx === logs.length) {
      _updateTrafficStats(logs.length, rps);
      const liveData = {
        running: true,
        total: trafficStats.total,
        human: trafficStats.human,
        bot: trafficStats.bot,
        rps,
        botPct: Math.round(trafficStats.bot / Math.max(1, trafficStats.total) * 100),
        toolCounts: Object.assign({}, trafficStats.toolCounts),
        lastLog: log,
        lastSession: session,
        progress: trafficStats.logIdx / logs.length,
      };
      window.NPS._liveTraffic = liveData;
      Store().emit('lab:traffic:live', liveData);
    }
  }, intervalMs);
}

function _appendLogLine(log, session) {
  const terminal = document.getElementById('traf-terminal');
  if (!terminal) return;
  const sc = Math.floor(log.status/100);
  const statusClass = `s${sc}xx`;
  const isBot = session?.type !== 'human';
  const toolColor = session?.type === 'human' ? '#f59e0b' : '#ef4444';
  const toolName = session?.tool || '—';

  const line = document.createElement('div');
  line.className = 'log-line';
  line.style.borderLeft = `2px solid ${isBot?'rgba(239,68,68,0.3)':'rgba(245,158,11,0.3)'}`;
  line.style.paddingLeft = '6px';
  line.style.marginBottom = '1px';
  line.innerHTML = `<span class="log-ts">${log.ts_formatted.substring(0,20)}</span> <span class="log-ip">${log.ip}</span> <span class="log-method ${log.method}">${log.method}</span> <span class="log-path">${log.path.substring(0,40)}</span> <span class="log-status ${statusClass}">${log.status}</span> <span class="log-bytes">${log.bytes}b</span> <span style="color:${toolColor};font-size:0.68rem">[${toolName}]</span>`;
  terminal.appendChild(line);

  // Keep only last 300 entries in DOM for performance
  if (terminal.children.length > 300) terminal.removeChild(terminal.firstChild);
  // Auto-scroll
  terminal.scrollTop = terminal.scrollHeight;

  // Update count label
  const countEl = document.getElementById('traf-log-count');
  if (countEl) countEl.textContent = `${trafficStats.total} solicitudes`;
}

function _updateTrafficStats(total, rps) {
  const elapsed = (Date.now() - trafficStats.startTime) / 1000;
  const pct = total > 0 ? Math.round((trafficStats.logIdx / total) * 100) : 0;
  const remaining = total > trafficStats.logIdx ? Math.round((total - trafficStats.logIdx) / rps) : 0;

  const up = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  up('ts-total', trafficStats.total.toLocaleString('es-PE'));
  up('ts-human', trafficStats.human.toLocaleString('es-PE'));
  up('ts-bot', trafficStats.bot.toLocaleString('es-PE'));
  up('ts-rps', `${rps} req/s`);
  up('ts-sessions', trafficStats.sessionsBuf.length.toLocaleString('es-PE'));
  up('traf-pct-label', `${pct}%`);
  up('traf-elapsed', `Tiempo transcurrido: ${Math.round(elapsed)}s`);
  up('traf-remaining', remaining > 0 ? `~${remaining}s restantes` : 'Finalizando...');

  const bar = document.getElementById('traf-progress-fill');
  if (bar) bar.style.width = `${pct}%`;
}

function pauseTraffic() {
  if (!trafficRunning) return;
  trafficPaused = !trafficPaused;
  const btn = document.getElementById('traf-pause-btn');
  if (btn) btn.innerHTML = trafficPaused ? '▶ Continuar' : '⏸ Pausar';
  _setStatusDot(trafficPaused ? 'orange' : 'green', trafficPaused ? 'Pausado' : 'Generando tráfico...');
  if (!trafficPaused) _animateDots(true);
}

function stopTraffic() {
  if (!trafficRunning) return;
  clearInterval(trafficInterval);
  trafficInterval = null;
  _finishTraffic(trafficStats.sessionsBuf, trafficStats.logsBuf, true);
}

function _finishTraffic(sessions, logs, wasStopped = false) {
  window.NPS._liveTraffic = { running: false };
  Store().emit('lab:traffic:live', { running: false, total: trafficStats.total, human: trafficStats.human, bot: trafficStats.bot });
  clearInterval(trafficInterval);
  trafficInterval = null;
  trafficRunning = false;
  trafficPaused  = false;
  _animateDots(false);

  _setBtn('traf-start-btn','');
  _setBtn('traf-pause-btn','hidden');
  _setBtn('traf-stop-btn','hidden');
  _setStatusDot('gray', 'Detenido');

  const termDot = document.getElementById('traf-term-dot');
  if (termDot) termDot.style.background = '#374151';

  const pct = logs.length > 0 ? Math.round((trafficStats.logIdx / logs.length)*100) : 100;
  const up = (id,val) => { const el=document.getElementById(id); if(el) el.textContent=val; };
  up('traf-pct-label', `${wasStopped?pct:100}%`);
  const bar = document.getElementById('traf-progress-fill');
  if (bar) bar.style.width = `${wasStopped?pct:100}%`;

  // Experiment record
  Store().addExperiment({
    id: Date.now(),
    name: `Tráfico en vivo — ${new Date().toLocaleTimeString('es-PE')}`,
    total: sessions.length,
    humanRatio: trafficStats.human / Math.max(1,trafficStats.total),
    seed: parseInt(document.getElementById('traf-seed')?.value||99),
    scenario: 'Tienda e-commerce',
    date: new Date().toISOString(),
    sessionCount: sessions.length,
    logCount: logs.length,
  });

  // Finish panel
  const fc = document.getElementById('traf-finish-card');
  if (fc) {
    fc.classList.remove('hidden');
    const summary = document.getElementById('traf-finish-summary');
    if (summary) summary.textContent = `Simulación ${wasStopped?'detenida':'completada'}. Se enviaron ${trafficStats.total.toLocaleString('es-PE')} solicitudes (${trafficStats.human} humanas simuladas + ${trafficStats.bot} artificiales) correspondientes a ${sessions.length} sesiones. Los datos están disponibles en Sentinel para análisis.`;
  }

  if (!wasStopped) toast(`Tráfico completado: ${trafficStats.total} solicitudes enviadas`, 'success');
}

function clearTrafficTerminal() {
  const t = document.getElementById('traf-terminal');
  if (t) t.innerHTML = '';
  const c = document.getElementById('traf-log-count');
  if (c) c.textContent = '0 solicitudes';
}

function _setBtn(id, hiddenClass) {
  const el = document.getElementById(id);
  if (!el) return;
  if (hiddenClass === 'hidden') el.classList.add('hidden');
  else el.classList.remove('hidden');
}

function _setStatusDot(color, label) {
  const dot = document.getElementById('traf-status-dot');
  const lbl = document.getElementById('traf-status-label');
  if (dot) { dot.className = `status-dot ${color} ${color==='green'?'pulse':''}`; }
  if (lbl) lbl.textContent = label;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const icn = {
  flask: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M9 3v6l-6 11a2 2 0 0 0 1.74 3h14.52a2 2 0 0 0 1.74-3L15 9V3"/><path d="M12 11.5c-2 0-3 .75-4.5.75"/></svg>`,
  laptop: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M0 20h24"/></svg>`,
  server: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/></svg>`,
  robot: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M12 2v9M8 11V9a4 4 0 0 1 8 0v2"/><circle cx="8.5" cy="16" r="1" fill="currentColor"/><circle cx="15.5" cy="16" r="1" fill="currentColor"/></svg>`,
  terminal: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
  shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  db: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>`,
};

window.NPS.LAB = {
  renderTopology, renderExperiments, renderLogs, renderDataset, renderTrafficGenerator,
  toggleAnimation, updateRatio, updatePreview, generateExperiment,
  filterLogs, setLogPage, exportLogs, updatePartitions, prepareDataset,
  startTraffic, pauseTraffic, stopTraffic, clearTrafficTerminal,
};

})();
