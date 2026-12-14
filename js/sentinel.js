/* ===== NETPUFF SENTINEL — SENTINEL MODULE ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Store = () => window.NPS.Store;
const Charts = () => window.NPS.Charts;
const Sim = () => window.NPS.Simulator;
const toast = (msg, type) => window.NPS.App && window.NPS.App.toast(msg, type);

let isAnalyzing = false;
let sessionPage = 1;
let sessionSearch = '';
let sessionFilter = 'all';
let sessionSort = { col: 'startMs', dir: 'asc' };
let researcherMode = false;

/* ===== MONITOR ===== */
function renderMonitor(container) {
  const analysis = Store().getState('sentinelAnalysis');
  const sessions = Store().getState('sessions') || [];
  const alerts = Store().getState('alerts') || [];
  const settings = Store().getState('settings') || {};
  researcherMode = settings.researcherMode || false;

  const analyzed = analysis ? analysis.totalSessions : 0;
  const pending = sessions.length - analyzed;
  const botPct = analysis ? analysis.botPct : 0;
  const humanPct = analysis ? analysis.humanPct : 0;
  const botCount = analysis ? analysis.botSessions : 0;
  const humanCount = analysis ? analysis.humanSessions : 0;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff Sentinel</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Monitor</span></div>
        <h1 class="page-title">Centro de Monitoreo</h1>
      </div>
      <div class="section-actions">
        <span class="status-dot ${analysis?'green pulse':'gray'}"></span>
        <span class="text-xs text-muted">${analysis?'Análisis completado':'Sin análisis'}</span>
      </div>
    </div>
    <div class="page-body">
      <div class="monitor-status-bar">
        <div class="status-bar-item"><span class="status-bar-label">Último análisis:</span><span class="status-bar-value">${analysis?new Date(analysis.timestamp).toLocaleString('es-PE'):'—'}</span></div>
        <div class="status-bar-item"><span class="status-bar-label">Modelo activo:</span><span class="status-bar-value">${modelLabel(settings.preferredModel||'randomForest')}</span></div>
        <div class="status-bar-item"><span class="status-bar-label">Tamaño de lote:</span><span class="status-bar-value">${settings.batchSize||50}</span></div>
        <div class="status-bar-item"><span class="status-bar-label">Alertas activas:</span><span class="status-bar-value" style="color:var(--color-red)">${alerts.filter(a=>a.status==='Nueva').length}</span></div>
      </div>
      <div class="kpi-grid mb-5">
        <div class="kpi-card" style="--kpi-color:var(--color-electric-light);--kpi-bg:rgba(37,99,235,0.1)">
          <div class="kpi-icon">${icn.shield}</div>
          <div class="kpi-label">Sesiones analizadas</div>
          <div class="kpi-value">${analyzed}</div>
        </div>
        <div class="kpi-card" style="--kpi-color:var(--color-orange);--kpi-bg:rgba(245,158,11,0.1)">
          <div class="kpi-icon">${icn.clock}</div>
          <div class="kpi-label">Sesiones pendientes</div>
          <div class="kpi-value">${Math.max(0,pending)}</div>
        </div>
        <div class="kpi-card" style="--kpi-color:var(--color-red);--kpi-bg:rgba(239,68,68,0.1)">
          <div class="kpi-icon">${icn.bot}</div>
          <div class="kpi-label">Tráfico artificial estimado</div>
          <div class="kpi-value">${botPct}% <span class="text-sm">(${botCount})</span></div>
        </div>
        <div class="kpi-card" style="--kpi-color:var(--color-green);--kpi-bg:rgba(16,185,129,0.1)">
          <div class="kpi-icon">${icn.human}</div>
          <div class="kpi-label">Humana simulada estimada</div>
          <div class="kpi-value">${humanPct}% <span class="text-sm">(${humanCount})</span></div>
        </div>
      </div>
      <div class="monitor-charts-grid mb-5">
        <div class="card">
          <div class="card-title mb-2">Distribución de tráfico</div>
          <div id="mon-donut" class="flex justify-center"></div>
        </div>
        <div class="card">
          <div class="card-title mb-2">Evolución temporal (24h simuladas)</div>
          <div id="mon-timeline"></div>
        </div>
        <div class="card">
          <div class="card-title mb-2">Solicitudes por ruta (Top 8)</div>
          <div id="mon-paths"></div>
        </div>
        <div class="card">
          <div class="card-title mb-2">Distribución códigos HTTP</div>
          <div id="mon-status"></div>
        </div>
      </div>
      <!-- LIVE CLASSIFICATION FEED -->
      <div class="card mb-5">
        <div class="live-card-header">
          <div class="card-title">Clasificación en tiempo real</div>
          <div class="flex items-center gap-2">
            <span class="status-dot gray" id="sentinel-live-dot"></span>
            <span class="text-xs text-muted" id="sentinel-live-label">En espera de tráfico</span>
          </div>
        </div>
        <div class="text-xs text-muted mb-3" style="padding:0 var(--space-4)">
          Las sesiones se clasifican aquí en tiempo real mientras el generador de tráfico está activo.
        </div>
        <div class="live-feed-table" id="sentinel-live-feed">
          <div class="live-feed-empty" id="sentinel-live-empty">
            Sin sesiones en vivo. <a href="#lab/traffic" onclick="NPS.Router.navigate('lab/traffic')" style="color:var(--color-teal-light)">Generar tráfico →</a>
          </div>
        </div>
      </div>

      <!-- ADVICE PANEL -->
      <div class="card mb-5">
        <div class="card-header">
          <div class="card-title">Recomendaciones del motor</div>
          <span class="badge badge-blue text-xs">IA Sentinel</span>
        </div>
        <div id="sentinel-advice-list">
          ${_buildAdvice(analysis, null)}
        </div>
      </div>

      <div class="card">
        <div class="card-title mb-3">Actividad reciente</div>
        <div class="activity-feed" id="activity-feed">
          ${generateActivityItems(analysis, sessions, alerts)}
        </div>
      </div>
    </div>`;

  setTimeout(() => {
    // Donut
    const donutEl = document.getElementById('mon-donut');
    if (donutEl) {
      Charts().DonutChart(donutEl, [
        {label:'Humana simulada', value:humanCount||500, color:'#10b981'},
        {label:'Bot/Artificial', value:botCount||500, color:'#ef4444'},
      ], { size:160, centerValue:`${humanPct||50}%`, centerLabel:'Humana' });
    }
    // Timeline
    const timeEl = document.getElementById('mon-timeline');
    if (timeEl) {
      const h = Array.from({length:24},(_,i)=>i);
      const human = h.map(i => Math.floor(Math.random()*30)+10);
      const bot = h.map(i => Math.floor(Math.random()*25)+5);
      Charts().LineChart(timeEl, [human, bot], { width:timeEl.clientWidth||300, height:160, colors:['#10b981','#ef4444'], labels:['Humana','Bot'], xLabels:h.map(i=>`${i}h`) });
    }
    // Paths
    const pathsEl = document.getElementById('mon-paths');
    if (pathsEl) {
      const logs = Store().getState('logs') || [];
      const pathCounts = {};
      logs.forEach(l => { if (!l.path.startsWith('/static')) pathCounts[l.path] = (pathCounts[l.path]||0)+1; });
      const topPaths = Object.entries(pathCounts).sort((a,b)=>b[1]-a[1]).slice(0,8);
      Charts().BarChart(pathsEl, topPaths.map(([k,v])=>({label:k,value:v})), { width:pathsEl.clientWidth||300, height:160, horizontal:true, color:'#3b82f6' });
    }
    // Status
    const statusEl = document.getElementById('mon-status');
    if (statusEl) {
      const logs = Store().getState('logs') || [];
      const statusCounts = {};
      logs.forEach(l => { const k = Math.floor(l.status/100)+'xx'; statusCounts[k]=(statusCounts[k]||0)+1; });
      Charts().DonutChart(statusEl, [
        {label:'2xx', value:statusCounts['2xx']||700, color:'#10b981'},
        {label:'3xx', value:statusCounts['3xx']||95, color:'#3b82f6'},
        {label:'4xx', value:statusCounts['4xx']||85, color:'#f59e0b'},
        {label:'5xx', value:statusCounts['5xx']||15, color:'#ef4444'},
      ], { size:160, centerValue:logs.length||895, centerLabel:'Total' });
    }
    // Seed live data
    const live = window.NPS._liveTraffic;
    if (live?.running) window.NPS._pageHandlers?.sentinel?.(live);
  }, 50);

  _registerSentinelLiveHandler();
}

function generateActivityItems(analysis, sessions, alerts) {
  const items = [];
  if (analysis) {
    items.push({ time:new Date(analysis.timestamp).toLocaleTimeString('es-PE'), msg:`Análisis completado — ${analysis.totalSessions} sesiones clasificadas`, badge:'badge-green' });
  }
  alerts.slice(0,4).forEach(a => {
    items.push({ time:new Date(a.timestamp).toLocaleTimeString('es-PE'), msg:a.message, badge:`badge-${a.priority==='CRÍTICA'?'red':a.priority==='ALTA'?'orange':'blue'}` });
  });
  if (sessions.length > 0) items.push({ time:'hace 1h', msg:`Experimento cargado — ${sessions.length} sesiones`, badge:'badge-teal' });
  if (items.length === 0) return '<div class="text-xs text-muted p-4">Sin actividad reciente. Ejecute un análisis.</div>';
  return items.map(it => `<div class="activity-item">
    <span class="activity-time">${it.time}</span>
    <span class="activity-msg">${it.msg}</span>
    <span class="badge ${it.badge} activity-badge">●</span>
  </div>`).join('');
}

/* ===== DETECTION ===== */
function renderDetection(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff Sentinel</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Motor de Detección</span></div>
        <h1 class="page-title">Motor de Detección</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="detection-center">
        <div class="detection-config">
          <div class="form-group mb-0">
            <label class="form-label">Modelo de detección</label>
            <select class="input" id="det-model">
              <option value="randomForest">Random Forest</option>
              <option value="isolationForest">Isolation Forest</option>
              <option value="cLstm">C-LSTM</option>
            </select>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Tamaño de lote</label>
            <input class="input" id="det-batch" type="number" value="${Store().getSetting('batchSize')||50}" min="1" max="1000"/>
          </div>
        </div>
        <button id="start-analysis-btn" onclick="NPS.Sentinel.startAnalysis()">
          ${icn.shieldBig}
          <span>INICIAR<br>ANÁLISIS</span>
        </button>
        <div class="analysis-pipeline" id="analysis-pipeline">
          ${['Cargando registros sintéticos','Preprocesando datos','Agrupando por sesiones','Extrayendo características','Ejecutando inferencia ilustrativa','Clasificando sesiones','Actualizando visualizaciones','Generando reporte'].map((s,i)=>`
            <div class="analysis-step" id="astep-${i}">
              <div class="analysis-step-icon" id="astep-icon-${i}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>
              </div>
              <div class="analysis-step-text">${s}</div>
              <div class="analysis-step-status" id="astep-status-${i}"></div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

async function startAnalysis() {
  if (isAnalyzing) return;
  const sessions = Store().getState('sessions') || [];
  if (sessions.length === 0) { toast('Genere un experimento en NetPuff LAB primero', 'warning'); return; }

  isAnalyzing = true;
  const btn = document.getElementById('start-analysis-btn');
  if (btn) btn.classList.add('running');
  if (btn) btn.disabled = true;

  const modelKey = document.getElementById('det-model')?.value || 'randomForest';
  const batchSize = parseInt(document.getElementById('det-batch')?.value) || 50;

  const stepMsgs = [
    'Cargando registros sintéticos', 'Preprocesando datos', 'Agrupando por sesiones',
    'Extrayendo características', 'Ejecutando inferencia ilustrativa',
    'Clasificando sesiones', 'Actualizando visualizaciones', 'Generando reporte'
  ];

  for (let i = 0; i < stepMsgs.length; i++) {
    const stepEl = document.getElementById(`astep-${i}`);
    const iconEl = document.getElementById(`astep-icon-${i}`);
    const statusEl = document.getElementById(`astep-status-${i}`);
    if (stepEl) stepEl.classList.add('active');
    if (iconEl) iconEl.innerHTML = `<svg class="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-electric-light)" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

    await sleep(600 + Math.random() * 400);

    if (stepEl) { stepEl.classList.remove('active'); stepEl.classList.add('done'); }
    if (iconEl) iconEl.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    if (statusEl) statusEl.textContent = '✓';
  }

  // Compute analysis
  const totalSessions = sessions.length;
  const analyzed = sessions.map(s => ({
    ...s,
    prediction: s.predictions?.[modelKey] || Sim().runInference(s.features, modelKey),
  }));
  const botSessions = analyzed.filter(s => s.prediction.prediction === 1).length;
  const humanSessions = totalSessions - botSessions;
  const botPct = Math.round(botSessions / totalSessions * 100);
  const humanPct = 100 - botPct;

  const analysis = {
    timestamp: new Date().toISOString(),
    modelKey,
    batchSize,
    totalSessions,
    botSessions,
    humanSessions,
    botPct,
    humanPct,
    sessions: analyzed,
  };
  Store().setState('sentinelAnalysis', analysis);
  Store().emit('sentinel:analysis:complete', analysis);

  // Generate alerts
  generateAlerts(botPct, botSessions);

  isAnalyzing = false;
  if (btn) { btn.classList.remove('running'); btn.disabled = false; }
  toast(`Análisis completado — ${totalSessions} sesiones clasificadas: ${humanSessions} humanas simuladas, ${botSessions} artificiales`, 'success');
}

function generateAlerts(botPct, botCount) {
  const settings = Store().getState('settings') || {};
  const alerts = Store().getState('alerts') || [];
  const critical = settings.criticalThreshold || 70;
  const high = settings.highThreshold || 50;
  const medium = settings.mediumThreshold || 30;

  if (botPct >= critical) {
    alerts.unshift({ id:`ALT-${Date.now()}`, timestamp:new Date().toISOString(), priority:'CRÍTICA', type:'Proporción crítica', message:`${botPct}% de tráfico artificial detectado (>${critical}%)`, affected:botCount, proportion:botPct, status:'Nueva' });
  } else if (botPct >= high) {
    alerts.unshift({ id:`ALT-${Date.now()}`, timestamp:new Date().toISOString(), priority:'ALTA', type:'Proporción alta', message:`${botPct}% de tráfico artificial detectado (>${high}%)`, affected:botCount, proportion:botPct, status:'Nueva' });
  } else if (botPct >= medium) {
    alerts.unshift({ id:`ALT-${Date.now()}`, timestamp:new Date().toISOString(), priority:'MEDIA', type:'Proporción moderada', message:`${botPct}% de tráfico artificial detectado (>${medium}%)`, affected:botCount, proportion:botPct, status:'Nueva' });
  } else {
    alerts.unshift({ id:`ALT-${Date.now()}`, timestamp:new Date().toISOString(), priority:'BAJA', type:'Informativa', message:`${botPct}% de tráfico artificial. Dentro de parámetros normales.`, affected:botCount, proportion:botPct, status:'Nueva' });
  }
  Store().setState('alerts', alerts.slice(0,50));
  window.NPS.App?.updateNotifBadge();
}

/* ===== SESSIONS ===== */
function renderSessions(container) {
  const settings = Store().getState('settings') || {};
  researcherMode = settings.researcherMode || false;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff Sentinel</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Sesiones</span></div>
        <h1 class="page-title">Explorador de Sesiones</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="sessions-toolbar">
        <div class="search-input-wrap" style="flex:1;min-width:200px">
          <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input class="input" placeholder="Buscar por ID de sesión, IP..." oninput="NPS.Sentinel.searchSessions(this.value)"/>
        </div>
        <select class="input" style="width:160px" onchange="NPS.Sentinel.filterSessions(this.value)">
          <option value="all">Todas las predicciones</option>
          <option value="human">Humana simulada</option>
          <option value="bot">Bot/Artificial</option>
        </select>
        <div class="researcher-toggle-wrap">
          <span>Modo investigador</span>
          <label class="toggle">
            <input type="checkbox" id="researcher-toggle" ${researcherMode?'checked':''} onchange="NPS.Sentinel.toggleResearcher(this.checked)"/>
            <div class="toggle-track"></div><div class="toggle-thumb"></div>
          </label>
        </div>
      </div>
      <div class="table-container">
        <table>
          <thead><tr>
            <th onclick="NPS.Sentinel.sortSessions('id')">ID <span class="sort-icon">↕</span></th>
            <th onclick="NPS.Sentinel.sortSessions('startMs')">Inicio <span class="sort-icon">↕</span></th>
            <th onclick="NPS.Sentinel.sortSessions('requests')">Solicitudes <span class="sort-icon">↕</span></th>
            <th onclick="NPS.Sentinel.sortSessions('duration')">Duración (s) <span class="sort-icon">↕</span></th>
            <th>Rutas</th>
            <th>Predicción</th>
            <th>Confianza</th>
            <th>Modelo</th>
            ${researcherMode?'<th>Ref.*</th>':''}
            <th>Acciones</th>
          </tr></thead>
          <tbody id="sessions-tbody"></tbody>
        </table>
      </div>
      <div class="flex items-center justify-between mt-4">
        <span class="text-sm text-muted" id="sess-count-label"></span>
        <div class="pagination" id="sess-pagination"></div>
      </div>
      ${researcherMode?'<div class="alert-box info mt-3 text-xs">* La columna Ref. muestra la etiqueta experimental (tipo de sesión generado). Para uso en investigación únicamente.</div>':''}
    </div>`;
  renderSessionRows();
}

function getFilteredSessions() {
  const analysis = Store().getState('sentinelAnalysis');
  let sessions = analysis ? analysis.sessions : (Store().getState('sessions') || []);
  if (sessionSearch) {
    const q = sessionSearch.toLowerCase();
    sessions = sessions.filter(s => s.id.toLowerCase().includes(q) || s.ip.toLowerCase().includes(q));
  }
  if (sessionFilter !== 'all') {
    sessions = sessions.filter(s => {
      const pred = s.prediction?.prediction ?? 0;
      return sessionFilter === 'bot' ? pred === 1 : pred === 0;
    });
  }
  return sessions;
}

function renderSessionRows() {
  const sessions = getFilteredSessions();
  const perPage = 20;
  const totalPages = Math.max(1, Math.ceil(sessions.length / perPage));
  if (sessionPage > totalPages) sessionPage = 1;
  const pageSessions = sessions.slice((sessionPage-1)*perPage, sessionPage*perPage);
  const tbody = document.getElementById('sessions-tbody');
  if (!tbody) return;
  tbody.innerHTML = pageSessions.map(s => {
    const pred = s.prediction?.prediction ?? 0;
    const conf = s.prediction?.confidence ?? 0.5;
    const isBot = pred === 1;
    const paths = new Set((s.requests||[]).map(r=>r.path).filter(p=>!p.startsWith('/static'))).size;
    return `<tr onclick="NPS.Sentinel.openSessionDetail('${s.id}')" style="cursor:pointer">
      <td><span class="font-mono text-xs">${s.id}</span></td>
      <td class="text-xs">${new Date(s.startMs).toLocaleTimeString('es-PE')}</td>
      <td>${(s.requests||[]).length}</td>
      <td>${s.duration?.toFixed(1)||'—'}</td>
      <td>${paths}</td>
      <td><span class="badge ${isBot?'badge-red':'badge-green'}">${isBot?'Bot/Artificial':'Humana simulada'}</span></td>
      <td><span class="font-mono text-xs">${(conf*100).toFixed(1)}%</span></td>
      <td><span class="badge badge-blue text-xs">${modelShort(Store().getSetting('preferredModel')||'randomForest')}</span></td>
      ${researcherMode?`<td><span class="badge ${s.label===1?'badge-orange':'badge-teal'} text-xs">${s.label===1?'Bot':'Humana'}</span></td>`:''}
      <td><button class="btn btn-ghost btn-icon-sm" onclick="event.stopPropagation();NPS.Sentinel.openSessionDetail('${s.id}')">${icn.eye}</button></td>
    </tr>`;
  }).join('') || '<tr><td colspan="10"><div class="empty-state"><div class="empty-title">Sin sesiones</div><div class="empty-desc">Ejecute un análisis primero</div></div></td></tr>';

  const countEl = document.getElementById('sess-count-label');
  if (countEl) countEl.textContent = `${sessions.length} sesiones`;
  const pagEl = document.getElementById('sess-pagination');
  if (pagEl) {
    const btns = [];
    btns.push(`<button class="page-btn" onclick="NPS.Sentinel.setSessionPage(${sessionPage-1})" ${sessionPage===1?'disabled':''}>‹</button>`);
    const range = Array.from({length:Math.min(5,totalPages)}, (_,i) => Math.max(1,Math.min(totalPages-4,sessionPage-2))+i);
    range.forEach(p => btns.push(`<button class="page-btn ${p===sessionPage?'active':''}" onclick="NPS.Sentinel.setSessionPage(${p})">${p}</button>`));
    btns.push(`<button class="page-btn" onclick="NPS.Sentinel.setSessionPage(${sessionPage+1})" ${sessionPage===totalPages?'disabled':''}>›</button>`);
    pagEl.innerHTML = btns.join('');
  }
}

function openSessionDetail(sessionId) {
  const analysis = Store().getState('sentinelAnalysis');
  const allSessions = analysis ? analysis.sessions : (Store().getState('sessions') || []);
  const s = allSessions.find(x => x.id === sessionId);
  if (!s) return;

  const pred = s.prediction?.prediction ?? 0;
  const isBot = pred === 1;
  const feats = s.features || {};
  const featDefs = [
    {key:'request_frequency',label:'Frecuencia solicitudes',unit:'req/min'},
    {key:'avg_interval',label:'Intervalo promedio',unit:'s'},
    {key:'std_interval',label:'Desv. estándar intervalos',unit:'s'},
    {key:'temporal_entropy',label:'Entropía temporal',unit:''},
    {key:'nav_depth',label:'Profundidad navegación',unit:'páginas'},
    {key:'static_dynamic_ratio',label:'Ratio estático/dinámico',unit:''},
    {key:'path_diversity',label:'Diversidad de rutas',unit:''},
    {key:'transition_pattern',label:'Patrón de transición',unit:''},
    {key:'avg_response_size',label:'Tamaño respuesta promedio',unit:'bytes'},
    {key:'status_distribution',label:'Distribución códigos HTTP',unit:''},
    {key:'useragent_variability',label:'Variabilidad User-Agent',unit:''},
    {key:'ip_persistence',label:'Persistencia de IP',unit:''},
  ];

  const paths = (s.requests||[]).filter(r=>!r.path.startsWith('/static')).map(r=>r.path).filter((v,i,a)=>a.indexOf(v)===i).slice(0,8);
  const allPreds = s.predictions || {};

  const html = `<div class="modal-overlay" id="sess-detail-modal" onclick="if(event.target.id==='sess-detail-modal')this.remove()">
    <div class="modal modal-xl">
      <div class="modal-header">
        <div>
          <div class="modal-title">Sesión ${s.id}</div>
          <div class="text-xs text-muted mt-1">${new Date(s.startMs).toLocaleString('es-PE')} · ${(s.requests||[]).length} solicitudes · ${s.duration?.toFixed(1)||0}s</div>
        </div>
        <div class="flex gap-2 items-center">
          <span class="badge ${isBot?'badge-red':'badge-green'} text-sm">${isBot?'Bot/Artificial':'Humana simulada'}</span>
          <button class="btn btn-ghost btn-icon" onclick="document.getElementById('sess-detail-modal').remove()">✕</button>
        </div>
      </div>
      <div class="modal-body">
        <!-- Navigation path -->
        <div class="mb-4">
          <div class="text-xs text-muted mb-2 font-semibold">RECORRIDO DE NAVEGACIÓN</div>
          <div class="session-nav-path">
            ${paths.map((p,i) => `<span class="path-node">${p}</span>${i<paths.length-1?'<span class="path-arrow">→</span>':''}`).join('')}
          </div>
        </div>
        <!-- Features -->
        <div class="mb-4">
          <div class="text-xs text-muted mb-2 font-semibold">12 INDICADORES EXTRAÍDOS</div>
          <div class="table-container">
            <table class="feature-table">
              <thead><tr><th>Indicador</th><th>Valor</th><th>Visualización</th></tr></thead>
              <tbody>
                ${featDefs.map(f => {
                  const val = feats[f.key] ?? '—';
                  const pct = typeof val === 'number' ? Math.min(100, (val / (f.key.includes('bytes')?100000:f.key==='nav_depth'?20:f.key==='request_frequency'?60:f.key==='avg_interval'?10:1)) * 100) : 50;
                  return `<tr>
                    <td>${f.label} <span class="text-xs text-muted">${f.unit?'('+f.unit+')':''}</span></td>
                    <td class="font-mono text-xs">${typeof val==='number'?val.toFixed(3):val}</td>
                    <td><div class="feature-mini-visual"><div style="height:100%;width:${pct}%;background:${isBot?'var(--color-red)':'var(--color-green)'}"></div></div></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <!-- Model predictions -->
        <div class="mb-4">
          <div class="text-xs text-muted mb-2 font-semibold">PREDICCIONES POR MODELO (ILUSTRATIVAS)</div>
          <div class="flex flex-col gap-2">
            ${['randomForest','isolationForest','cLstm'].map(mk => {
              const mp = allPreds[mk] || Sim().runInference(feats, mk);
              const mBot = mp.prediction === 1;
              return `<div class="model-vote">
                <span class="model-vote-name">${modelLabel(mk)}</span>
                <span class="model-vote-pred ${mBot?'text-red':'text-green'}">${mBot?'Bot/Artificial':'Humana simulada'}</span>
                <span class="model-vote-conf">${(mp.confidence*100).toFixed(1)}%</span>
              </div>`;
            }).join('')}
          </div>
        </div>
        ${researcherMode ? `<div class="researcher-block">
          <div class="researcher-label">🔬 Modo Investigador — Etiqueta experimental de referencia</div>
          <span class="badge ${s.label===1?'badge-orange':'badge-teal'}">${s.label===1?'Bot ('+s.tool+')':'Humana simulada (Selenium)'}</span>
          <div class="researcher-disclaimer">Esta etiqueta identifica el tipo de sesión tal como fue configurado en el experimento. No es una validación real, sino una referencia del escenario experimental.</div>
        </div>` : ''}
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('sess-detail-modal').remove()">Cerrar</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

/* ===== ALERTS ===== */
function renderAlerts(container) {
  const alerts = Store().getState('alerts') || [];
  const settings = Store().getState('settings') || {};

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff Sentinel</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Alertas</span></div>
        <h1 class="page-title">Centro de Alertas</h1>
      </div>
      <span class="badge badge-${alerts.filter(a=>a.status==='Nueva').length?'red':'gray'}">${alerts.filter(a=>a.status==='Nueva').length} nuevas</span>
    </div>
    <div class="page-body">
      <div class="no-block-notice">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        Las alertas son informativas. Este prototipo no implementa bloqueo automático de tráfico ni agentes.
      </div>
      <div class="flex gap-2 mb-4" id="alert-filters">
        <button class="alert-priority-btn all active" onclick="NPS.Sentinel.filterAlerts('all',this)">Todas (${alerts.length})</button>
        ${['CRÍTICA','ALTA','MEDIA','BAJA'].map(p=>`<button class="alert-priority-btn ${p.toLowerCase()}" onclick="NPS.Sentinel.filterAlerts('${p}',this)">${p} (${alerts.filter(a=>a.priority===p).length})</button>`).join('')}
      </div>
      <div id="alerts-list">
        ${renderAlertItems(alerts)}
      </div>
      <div class="threshold-config" id="threshold-config">
        <div class="threshold-config-title">Configuración de umbrales de alerta</div>
        ${[{label:'CRÍTICA',key:'criticalThreshold',color:'red'},{label:'ALTA',key:'highThreshold',color:'orange'},{label:'MEDIA',key:'mediumThreshold',color:'yellow'}].map(t=>`
          <div class="threshold-row-ctrl">
            <span class="threshold-label"><span class="badge badge-${t.color}">${t.label}</span></span>
            <input type="range" class="range-input flex-1" min="10" max="90" value="${settings[t.key]||50}" oninput="document.getElementById('thr-${t.key}').textContent=this.value+'%'"/>
            <span class="threshold-pct" id="thr-${t.key}">${settings[t.key]||50}%</span>
          </div>`).join('')}
        <button class="btn btn-primary btn-sm mt-3" onclick="NPS.Sentinel.saveThresholds()">Guardar umbrales</button>
      </div>
    </div>`;
}

function renderAlertItems(alerts) {
  if (alerts.length === 0) return '<div class="empty-state"><div class="empty-title">Sin alertas</div><div class="empty-desc">Ejecute un análisis para generar alertas</div></div>';
  return alerts.map(a => `<div class="card card-sm mb-3" id="alert-${a.id}">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <span class="badge badge-${a.priority==='CRÍTICA'?'red':a.priority==='ALTA'?'orange':a.priority==='MEDIA'?'orange':'blue'}">${a.priority}</span>
        <div>
          <div class="font-semibold text-sm">${a.type}</div>
          <div class="text-xs text-muted">${a.message}</div>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <div class="text-right text-xs text-muted">
          <div>${new Date(a.timestamp).toLocaleString('es-PE')}</div>
          <div>${a.affected} sesiones · ${a.proportion}%</div>
        </div>
        <span class="badge badge-${a.status==='Nueva'?'red':a.status==='Revisada'?'orange':'green'}">${a.status}</span>
        ${a.status==='Nueva'?`<button class="btn btn-secondary btn-sm" onclick="NPS.Sentinel.reviewAlert('${a.id}')">Revisar</button>`:''}
      </div>
    </div>
  </div>`).join('');
}

function filterAlerts(priority, btn) {
  document.querySelectorAll('.alert-priority-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const alerts = Store().getState('alerts') || [];
  const filtered = priority === 'all' ? alerts : alerts.filter(a => a.priority === priority);
  const list = document.getElementById('alerts-list');
  if (list) list.innerHTML = renderAlertItems(filtered);
}

function reviewAlert(id) {
  const alerts = Store().getState('alerts') || [];
  const alert = alerts.find(a => a.id === id);
  if (alert) { alert.status = 'Revisada'; Store().setState('alerts', alerts); renderAlerts(document.getElementById('main-content')); }
}

function saveThresholds() {
  const critical = parseInt(document.getElementById('thr-criticalThreshold')?.textContent) || 70;
  const high = parseInt(document.getElementById('thr-highThreshold')?.textContent) || 50;
  const medium = parseInt(document.getElementById('thr-mediumThreshold')?.textContent) || 30;
  Store().updateSettings({ criticalThreshold: critical, highThreshold: high, mediumThreshold: medium });
  toast('Umbrales guardados', 'success');
}

/* ===== SETTINGS ===== */
function renderSettings(container) {
  const settings = Store().getState('settings') || {};
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff Sentinel</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Configuración</span></div>
        <h1 class="page-title">Configuración</h1>
      </div>
    </div>
    <div class="page-body" style="max-width:720px">
      <div class="settings-section">
        <div class="settings-section-title">Modelo preferido</div>
        <div class="settings-row">
          <div><div class="settings-row-label">Modelo de clasificación</div><div class="settings-row-desc">Se usará por defecto en el análisis y visualizaciones</div></div>
          <div class="radio-group">
            ${['randomForest','isolationForest','cLstm'].map(m=>`<label class="radio-opt"><input type="radio" name="model" value="${m}" ${settings.preferredModel===m?'checked':''}/>${modelShort(m)}</label>`).join('')}
          </div>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section-title">Umbrales de alertas</div>
        ${[{label:'Umbral CRÍTICA',key:'criticalThreshold',default:70},{label:'Umbral ALTA',key:'highThreshold',default:50},{label:'Umbral MEDIA',key:'mediumThreshold',default:30}].map(t=>`
          <div class="settings-row">
            <div class="settings-row-label">${t.label}</div>
            <div class="flex items-center gap-3">
              <input type="range" class="range-input" min="10" max="90" value="${settings[t.key]||t.default}" id="set-${t.key}" oninput="document.getElementById('setv-${t.key}').textContent=this.value+'%'" style="width:140px"/>
              <span class="text-sm font-mono" id="setv-${t.key}">${settings[t.key]||t.default}%</span>
            </div>
          </div>`).join('')}
      </div>
      <div class="settings-section">
        <div class="settings-section-title">Procesamiento</div>
        <div class="settings-row">
          <div class="settings-row-label">Tamaño de lote</div>
          <input class="input" id="set-batchSize" type="number" value="${settings.batchSize||50}" min="1" max="1000" style="width:100px"/>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section-title">Interfaz</div>
        <div class="settings-row">
          <div><div class="settings-row-label">Modo investigador</div><div class="settings-row-desc">Muestra etiquetas experimentales de referencia en la tabla de sesiones</div></div>
          <label class="toggle"><input type="checkbox" id="set-researcher" ${settings.researcherMode?'checked':''}/><div class="toggle-track"></div><div class="toggle-thumb"></div></label>
        </div>
        <div class="settings-row">
          <div class="settings-row-label">Tema</div>
          <div class="radio-group">
            <label class="radio-opt"><input type="radio" name="theme" value="dark" ${settings.theme!=='light'?'checked':''}/> Oscuro</label>
            <label class="radio-opt"><input type="radio" name="theme" value="light" ${settings.theme==='light'?'checked':''}/> Claro</label>
          </div>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section-title">Datos</div>
        <div class="settings-row">
          <div><div class="settings-row-label">Reiniciar todos los datos</div><div class="settings-row-desc" style="color:var(--color-red)">Elimina todos los datos del prototipo y restaura el estado inicial</div></div>
          <button class="btn btn-danger" onclick="NPS.Sentinel.confirmReset()">Reiniciar</button>
        </div>
      </div>
      <div class="flex gap-3">
        <button class="btn btn-primary" onclick="NPS.Sentinel.saveSettings()">Guardar configuración</button>
        <button class="btn btn-secondary" onclick="NPS.Router.navigate('sentinel/monitor')">Cancelar</button>
      </div>
    </div>`;
}

function saveSettings() {
  const model = document.querySelector('input[name="model"]:checked')?.value || 'randomForest';
  const theme = document.querySelector('input[name="theme"]:checked')?.value || 'dark';
  const batchSize = parseInt(document.getElementById('set-batchSize')?.value) || 50;
  const researcherMode = document.getElementById('set-researcher')?.checked || false;
  const critical = parseInt(document.getElementById('setv-criticalThreshold')?.textContent) || 70;
  const high = parseInt(document.getElementById('setv-highThreshold')?.textContent) || 50;
  const medium = parseInt(document.getElementById('setv-mediumThreshold')?.textContent) || 30;
  Store().updateSettings({ preferredModel:model, theme, batchSize, researcherMode, criticalThreshold:critical, highThreshold:high, mediumThreshold:medium });
  window.NPS.App?.applyTheme(theme);
  toast('Configuración guardada', 'success');
}

function confirmReset() {
  const html = `<div class="modal-overlay" id="reset-modal">
    <div class="modal">
      <div class="modal-header"><div class="modal-title">⚠ Confirmar reinicio</div></div>
      <div class="modal-body">
        <p>Esta acción eliminará todos los datos del prototipo (sesiones, análisis, alertas, pedidos adicionales) y restaurará el estado inicial. Esta acción no se puede deshacer.</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('reset-modal').remove()">Cancelar</button>
        <button class="btn btn-danger" onclick="NPS.Store.reset();document.getElementById('reset-modal').remove();NPS.Router.navigate('portal');NPS.App.toast('Datos reiniciados','info')">Reiniciar todo</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

/* helpers */
function modelLabel(k) { return {randomForest:'Random Forest',isolationForest:'Isolation Forest',cLstm:'C-LSTM'}[k]||k; }
function modelShort(k) { return {randomForest:'RF',isolationForest:'IF',cLstm:'C-LSTM'}[k]||k; }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

const icn = {
  shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  shieldBig: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
  clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  bot: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M12 2v9"/><circle cx="8.5" cy="16" r="1" fill="currentColor"/><circle cx="15.5" cy="16" r="1" fill="currentColor"/></svg>`,
  human: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>`,
  eye: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

/* ===== LIVE FEED HANDLER ===== */
function _registerSentinelLiveHandler() {
  window.NPS._pageHandlers = window.NPS._pageHandlers || {};
  window.NPS._pageHandlers.sentinel = function(data) {
    if (!data) return;
    const dot = document.getElementById('sentinel-live-dot');
    const lbl = document.getElementById('sentinel-live-label');
    if (!dot) return;
    if (!data.running) {
      dot.className = 'status-dot gray';
      if (lbl) lbl.textContent = 'Generación detenida';
      return;
    }
    dot.className = 'status-dot green pulse';
    if (lbl) lbl.textContent = `Clasificando... ${data.total || 0} solicitudes`;
    const feed = document.getElementById('sentinel-live-feed');
    if (!feed) return;
    const emptyEl = document.getElementById('sentinel-live-empty');
    if (emptyEl) emptyEl.style.display = 'none';
    const sess = data.lastSession;
    if (!sess) return;
    const features = sess.features || (window.NPS.Simulator?.computeFeatures(sess));
    const pred = features ? window.NPS.Simulator?.runInference(features, 'randomForest') : null;
    const isBot = pred ? pred.prediction === 1 : sess.type === 'bot';
    const conf = pred ? Math.round((pred.confidence || 0.8) * 100) : 80;
    const row = document.createElement('div');
    row.className = `live-feed-row ${isBot ? 'bot' : 'human'}`;
    row.style.animation = 'slideInRow 0.2s ease-out';
    row.innerHTML = `
      <div class="live-feed-id">${sess.id || '—'}</div>
      <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted)">${sess.ip || '—'}</div>
      <div style="font-size:0.75rem;color:${isBot?'var(--color-red)':'var(--color-orange)'}">
        ${isBot ? '🤖' : '🧑'} ${sess.tool || '—'}
      </div>
      <div><span class="badge ${isBot ? 'badge-red' : 'badge-green'}" style="font-size:0.7rem">${isBot ? 'Bot/Artificial' : 'Humana sim.'}</span></div>
      <div style="font-size:0.75rem;color:var(--text-muted)">${conf}%</div>
      <div style="font-size:0.7rem;color:var(--text-muted)">${new Date().toLocaleTimeString('es-PE')}</div>
    `;
    feed.insertBefore(row, feed.firstChild);
    while (feed.children.length > 13) feed.removeChild(feed.lastChild);
    const adviceList = document.getElementById('sentinel-advice-list');
    if (adviceList && window.NPS._liveTraffic) {
      adviceList.innerHTML = _buildAdvice(window.NPS.Store.getState('sentinelAnalysis'), window.NPS._liveTraffic);
    }
  };
}

/* ===== ADVICE BUILDER ===== */
function _buildAdvice(analysis, liveData) {
  const advices = [];
  if (liveData?.running) {
    const bp = liveData.botPct || 0;
    const tc = liveData.toolCounts || {};
    if (bp >= 60) advices.push({ level:'critical', title:'Saturación de tráfico artificial', msg:`El ${bp}% del tráfico actual es artificial. El servidor ERP está siendo sobrecargado. Implemente rate limiting urgente y considere bloquear las IPs de origen.` });
    else if (bp >= 35) advices.push({ level:'high', title:'Tráfico artificial significativo', msg:`${bp}% del tráfico detectado es artificial. Se recomienda revisar los logs y activar reglas de firewall para las IPs más activas.` });
    else if (bp >= 15) advices.push({ level:'medium', title:'Anomalía detectada', msg:`${bp}% de solicitudes presentan patrones no humanos. Monitorice la evolución y considere implementar CAPTCHA en formularios críticos.` });
    if ((tc.jmeter || 0) > 0) advices.push({ level:'high', title:'JMeter detectado — Test de carga artificial', msg:`Se detectaron ${tc.jmeter} solicitudes con huella JMeter (Apache-HttpClient). Patrón consistente con prueba de carga automatizada. Implemente throttling de conexiones por IP (p. ej. iptables: 10 conn/s).` });
    if ((tc.scrapy || 0) > 0) advices.push({ level:'high', title:'Scrapy detectado — Crawler activo', msg:`${tc.scrapy} solicitudes provienen de Scrapy. El crawler está enumerando rutas del catálogo sistemáticamente. Añada robots.txt con Disallow: / y bloquee el User-Agent "Scrapy" en Apache.` });
    if ((tc.curl || 0) > 0) advices.push({ level:'medium', title:'curl detectado — Scripting automatizado', msg:`${tc.curl} solicitudes usan curl como cliente HTTP. Posible script automatizado. Revise ModSecurity y bloquee User-Agents sin cabecera Accept estándar.` });
    if ((tc.selenium || 0) > 50) advices.push({ level:'low', title:'Selenium — Navegación automatizada simulada', msg:`${tc.selenium} solicitudes provienen de Selenium. Aunque imita navegación humana, los patrones de timing lo distinguen. Considere implementar un detector de headless browsers.` });
  }
  if (analysis) {
    if (!liveData?.running) {
      const bp = analysis.botPct || 0;
      if (bp >= 50) advices.push({ level:'critical', title:'Resultado del análisis: mayoría artificial', msg:`El análisis clasificó ${analysis.botSessions} sesiones (${bp}%) como artificiales. Se recomienda investigar las IPs de origen y aplicar bloqueos a nivel de servidor web.` });
      else if (bp >= 25) advices.push({ level:'high', title:'Resultado: porcentaje elevado de bots', msg:`${bp}% de sesiones artificiales detectadas. Revise los reportes y active alertas automáticas para cuando supere este umbral.` });
    }
    advices.push({ level:'low', title:'Configure umbrales de alerta', msg:'Ajuste los umbrales en Sentinel → Configuración para recibir notificaciones automáticas cuando el tráfico artificial supere sus límites.' });
    advices.push({ level:'info', title:'Genere un reporte para el equipo', msg:'Los resultados pueden exportarse como CSV o JSON en Sentinel → Reportes para compartir con el equipo de seguridad.' });
  }
  if (advices.length === 0) {
    return `<div class="text-sm text-muted text-center p-4">Las recomendaciones aparecerán cuando haya tráfico activo o un análisis completado.<br>
      <a href="#lab/traffic" onclick="NPS.Router.navigate('lab/traffic')" style="color:var(--color-teal-light)">Generar tráfico →</a> o
      <a href="#sentinel/detection" onclick="NPS.Router.navigate('sentinel/detection')" style="color:var(--color-electric-light)">Iniciar análisis →</a>
    </div>`;
  }
  const icons = {
    critical:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-red)" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    high:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    medium:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>`,
    low:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-electric-light)" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/></svg>`,
    info:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-teal)" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`,
  };
  const labels = { critical:'CRÍTICA', high:'ALTA', medium:'MEDIA', low:'BAJA', info:'INFO' };
  return advices.map(a => `
    <div class="advice-item advice-${a.level}">
      <div class="advice-icon">${icons[a.level]||icons.info}</div>
      <div class="advice-content">
        <div class="advice-title">${a.title}</div>
        <div class="advice-msg">${a.msg}</div>
      </div>
      <div class="advice-badge advice-badge-${a.level}">${labels[a.level]||'INFO'}</div>
    </div>`).join('');
}

window.NPS.Sentinel = {
  renderMonitor, renderDetection, renderSessions, renderAlerts, renderSettings,
  startAnalysis, openSessionDetail, filterAlerts, reviewAlert, saveThresholds,
  saveSettings, confirmReset,
  searchSessions(v){ sessionSearch=v; sessionPage=1; renderSessionRows(); },
  filterSessions(v){ sessionFilter=v; sessionPage=1; renderSessionRows(); },
  sortSessions(col){ sessionSort.col=col; renderSessionRows(); },
  setSessionPage(p){ const s=getFilteredSessions();const t=Math.max(1,Math.ceil(s.length/20));sessionPage=Math.max(1,Math.min(p,t));renderSessionRows(); },
  toggleResearcher(v){ researcherMode=v; Store().updateSettings({researcherMode:v}); renderSessionRows(); },
};

})();
