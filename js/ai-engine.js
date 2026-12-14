/* ===== NETPUFF SENTINEL — AI ENGINE MODULE ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Store = () => window.NPS.Store;
const Charts = () => window.NPS.Charts;
const Sim = () => window.NPS.Simulator;
const toast = (msg, type) => window.NPS.App && window.NPS.App.toast(msg, type);

let currentModelTab = 'randomForest';
let isTraining = false;

const FEATURES_DEF = {
  temporal: [
    { num:1, key:'request_frequency', name:'Frecuencia de solicitudes', formula:'N/T (req/min)', desc:'Número de solicitudes generadas por minuto durante la sesión.' },
    { num:2, key:'avg_interval', name:'Intervalo promedio', formula:'Σ(Δt) / (N-1)', desc:'Tiempo medio en segundos entre solicitudes consecutivas.' },
    { num:3, key:'std_interval', name:'Desviación estándar de intervalos', formula:'σ(Δt)', desc:'Regularidad del patrón temporal. Valores bajos indican comportamiento robótico.' },
    { num:4, key:'temporal_entropy', name:'Entropía temporal', formula:'H(Δt) = -Σ p·log₂p', desc:'Aleatoriedad de los intervalos de tiempo.' },
  ],
  navigational: [
    { num:5, key:'nav_depth', name:'Profundidad de navegación', formula:'|Páginas únicas|', desc:'Cantidad de páginas dinámicas distintas visitadas.' },
    { num:6, key:'static_dynamic_ratio', name:'Proporción estáticos/dinámicos', formula:'Nest / Ntotal', desc:'Fracción de solicitudes a recursos estáticos (CSS, JS, imágenes).' },
    { num:7, key:'path_diversity', name:'Diversidad de rutas', formula:'|Rutas únicas| / N', desc:'Diversidad de rutas visitadas respecto al total de solicitudes.' },
    { num:8, key:'transition_pattern', name:'Patrón de transición', formula:'|Trans.únicas| / (Ndyn-1)', desc:'Variedad en las transiciones entre páginas consecutivas.' },
  ],
  statistical: [
    { num:9, key:'avg_response_size', name:'Tamaño promedio de respuesta', formula:'Σ(bytes) / N', desc:'Media del tamaño en bytes de las respuestas HTTP.' },
    { num:10, key:'status_distribution', name:'Distribución de códigos HTTP', formula:'H(status) = -Σ p·log₂p', desc:'Entropía de la distribución de códigos de respuesta.' },
    { num:11, key:'useragent_variability', name:'Variabilidad de User-Agent', formula:'|UA únicos|', desc:'Número de User-Agents distintos usados en la sesión.' },
    { num:12, key:'ip_persistence', name:'Persistencia de IP', formula:'1 si IP única, 0 si no', desc:'Indica si la sesión usa una única dirección IP de origen.' },
  ],
};

const DIM_COLORS = { temporal:'var(--color-electric)', navigational:'var(--color-teal)', statistical:'var(--color-purple)' };
const DIM_ICONS = {
  temporal: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  navigational: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>`,
  statistical: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
};

/* ===== FEATURES ===== */
function renderFeatures(container) {
  const sessions = Store().getState('sessions') || [];
  const sampleSessions = sessions.slice(0, 5);

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">AI Engine</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Características</span></div>
        <h1 class="page-title">Extracción de Características</h1>
      </div>
      <span class="badge badge-blue">12 indicadores en 3 dimensiones</span>
    </div>
    <div class="page-body">
      ${sessions.length === 0 ? `<div class="alert-box warning mb-5">No hay datos de sesión. Genere un experimento en NetPuff LAB primero.</div>` : ''}
      ${['temporal','navigational','statistical'].map(dim => renderDimensionCard(dim, sampleSessions)).join('')}
    </div>`;
}

function renderDimensionCard(dim, samples) {
  const defs = FEATURES_DEF[dim];
  const dimLabels = {temporal:'Dimensión Temporal', navigational:'Dimensión Navegacional', statistical:'Dimensión Estadística'};
  const dimLabel = dimLabels[dim];
  const color = DIM_COLORS[dim];
  const icon = DIM_ICONS[dim];

  const rows = defs.map(f => {
    const vals = samples.map(s => s.features ? (s.features[f.key] ?? 0) : 0);
    const maxVal = Math.max(...vals, 0.001);
    const avg = vals.length > 0 ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
    const barW = Math.min(100, (avg / maxVal) * 100);
    return `<div class="feature-row">
      <div class="feature-num">#${f.num}</div>
      <div>
        <div class="feature-name">${f.name}</div>
        <div class="feature-mini-bar"><div class="feature-mini-fill" style="width:${barW}%;background:${color}"></div></div>
      </div>
      <div class="feature-desc">${f.desc}</div>
      <code class="feature-formula">${f.formula}</code>
      <div class="feature-value" style="color:${color}">${typeof avg==='number'?avg.toFixed(2):avg}</div>
    </div>`;
  }).join('');

  return `<div class="dimension-card">
    <div class="dimension-header" onclick="this.classList.toggle('open');this.nextElementSibling.classList.toggle('open')">
      <div class="dimension-icon" style="background:${color}22;color:${color}">${icon}</div>
      <div class="dimension-title">${dimLabel}</div>
      <div class="dimension-count">${defs.length} indicadores</div>
      <svg class="dimension-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
    </div>
    <div class="dimension-body open">
      ${rows}
      ${samples.length > 0 ? `<div class="mt-4 text-xs text-muted">Valores promedio sobre ${samples.length} sesión(es) de muestra del experimento actual.</div>` : ''}
    </div>
  </div>`;
}

/* ===== MODELS ===== */
function renderModels(container) {
  const models = Store().getState('models') || {};
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">AI Engine</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Modelos</span></div>
        <h1 class="page-title">Gestión de Modelos</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="model-tabs">
        <button class="model-tab-btn ${currentModelTab==='randomForest'?'active':''}" onclick="NPS.AI.switchModelTab('randomForest')">🌲 Random Forest</button>
        <button class="model-tab-btn ${currentModelTab==='isolationForest'?'active':''}" onclick="NPS.AI.switchModelTab('isolationForest')">🔍 Isolation Forest</button>
        <button class="model-tab-btn ${currentModelTab==='cLstm'?'active':''}" onclick="NPS.AI.switchModelTab('cLstm')">🧠 C-LSTM</button>
      </div>
      ${renderModelCard('randomForest', models.randomForest)}
      ${renderModelCard('isolationForest', models.isolationForest)}
      ${renderModelCard('cLstm', models.cLstm)}
    </div>`;
}

function renderModelCard(modelKey, modelState) {
  const isActive = currentModelTab === modelKey;
  const configs = {
    randomForest: {
      name:'Random Forest', type:'Supervisado', typeColor:'badge-blue',
      illustration: randomForestSVG(),
      desc:'Conjunto de N árboles de decisión entrenados con muestras bootstrap. La predicción final es la votación mayoritaria de todos los árboles. Efectivo para detectar patrones no lineales en las 12 características extraídas.',
      params: [
        {label:'Estimadores (N)', key:'nEstimators', default:100},
        {label:'Profundidad máx.', key:'maxDepth', default:15},
        {label:'Min. muestras hoja', key:'minSamples', default:2},
      ]
    },
    isolationForest: {
      name:'Isolation Forest', type:'No supervisado', typeColor:'badge-teal',
      illustration: isolationForestSVG(),
      desc:'Detecta anomalías aislando observaciones mediante particiones aleatorias. Las sesiones que requieren pocas particiones para ser aisladas son marcadas como anómalas (tráfico artificial). No requiere etiquetas de entrenamiento.',
      params: [
        {label:'Contaminación', key:'contamination', default:0.5},
      ]
    },
    cLstm: {
      name:'C-LSTM', type:'Supervisado (Deep)', typeColor:'badge-purple',
      illustration: clstmSVG(),
      desc:'Arquitectura híbrida Conv1D → LSTM → Dense. La capa convolucional extrae patrones locales en la secuencia temporal de solicitudes, y la LSTM captura dependencias de largo alcance en el comportamiento de navegación.',
      params: [
        {label:'Épocas', key:'epochs', default:50},
        {label:'Batch size', key:'batchSize', default:32},
        {label:'Learning rate', key:'learningRate', default:0.001},
      ]
    },
  };
  const cfg = configs[modelKey];
  const st = modelState || {};

  return `<div class="model-card-detail ${isActive?'active':''}" id="model-card-${modelKey}">
    <div class="model-illustration">${cfg.illustration}</div>
    <div class="model-info">
      <span class="model-type-badge badge ${cfg.typeColor}">${cfg.type}</span>
      <h3 style="margin-bottom:0.75rem">${cfg.name}</h3>
      <p class="model-desc">${cfg.desc}</p>
      <div class="hyperparams">
        ${cfg.params.map(p => `<div class="hyperparam">
          <span class="hyperparam-label">${p.label}</span>
          <input class="hyperparam-input" type="number" value="${st[p.key]||p.default}" onchange="NPS.AI.updateModelParam('${modelKey}','${p.key}',this.value)" step="any"/>
        </div>`).join('')}
      </div>
      <div class="model-status-row">
        <span class="model-status-label">Estado</span>
        <span class="badge ${st.lastRun ? 'badge-green' : 'badge-gray'}">${st.lastRun ? 'Entrenado' : 'Configurado'}</span>
        <span class="model-status-label">Última ejecución</span>
        <span class="text-xs text-muted">${st.lastRun ? new Date(st.lastRun).toLocaleString('es-PE') : 'Nunca'}</span>
      </div>
    </div>
  </div>`;
}

function switchModelTab(key) {
  currentModelTab = key;
  renderModels(document.getElementById('main-content'));
}

function updateModelParam(modelKey, paramKey, value) {
  const models = Store().getState('models');
  if (models[modelKey]) { models[modelKey][paramKey] = parseFloat(value) || value; Store().setState('models', models); }
}

/* ===== TRAINING ===== */
function renderTraining(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">AI Engine</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Entrenamiento</span></div>
        <h1 class="page-title">Entrenamiento Simulado</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="demo-warning mb-5">⚠ SIMULACIÓN DEMOSTRATIVA — No se entrena ni ejecuta un modelo de ML real en esta interfaz</div>
      <div class="training-layout">
        <div>
          <div class="training-steps" id="training-steps">
            ${trainingStepsDef().map((s,i) => `<div class="pipeline-step pending" id="tstep-${i}">
              <div class="step-icon pending" id="tstep-icon-${i}">${i+1}</div>
              <div class="step-label">${s.label}</div>
              <div class="step-time" id="tstep-time-${i}"></div>
            </div>`).join('')}
          </div>
          <div id="train-results" class="hidden mt-6">
            <div class="card">
              <div class="card-title mb-4">Resultados ilustrativos</div>
              <div id="train-cm"></div>
              <div class="mt-4" id="train-metrics-table"></div>
              <div class="alert-box warning mt-4 text-xs">VALORES ILUSTRATIVOS — Calculados sobre predicciones sintéticas. No son resultados de un modelo realmente entrenado.</div>
            </div>
          </div>
        </div>
        <div class="training-controls">
          <div class="form-group">
            <label class="form-label">Modelo</label>
            <select class="input" id="train-model-select">
              <option value="randomForest">Random Forest</option>
              <option value="isolationForest">Isolation Forest</option>
              <option value="cLstm">C-LSTM</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Progreso</label>
            <div class="progress-bar mb-2"><div class="progress-fill" id="train-progress" style="width:0%"></div></div>
            <span class="text-xs text-muted" id="train-pct">0%</span>
          </div>
          <button class="btn btn-primary w-full" id="train-btn" onclick="NPS.AI.startTraining()">▶ Iniciar entrenamiento simulado</button>
          <div class="training-log" id="training-log"></div>
          <div class="demo-warning mt-2" style="font-size:10px">ENTORNO DEMOSTRATIVO</div>
        </div>
      </div>
    </div>`;
}

function trainingStepsDef() {
  return [
    { label:'Preparación de datos y verificación de particiones', duration:600 },
    { label:'Extracción de características (12 indicadores)', duration:900 },
    { label:'Configuración de hiperparámetros del modelo', duration:400 },
    { label:'Entrenamiento (simulado con barra de progreso)', duration:3000 },
    { label:'Validación sobre conjunto de validación', duration:700 },
    { label:'Evaluación sobre conjunto de prueba', duration:600 },
    { label:'Finalización y guardado del modelo simulado', duration:400 },
  ];
}

async function startTraining() {
  if (isTraining) return;
  const sessions = Store().getState('sessions') || [];
  if (sessions.length === 0) { toast('Genere un experimento en LAB primero', 'warning'); return; }

  isTraining = true;
  const btn = document.getElementById('train-btn');
  if (btn) btn.disabled = true;
  document.getElementById('train-results')?.classList.add('hidden');

  const modelKey = document.getElementById('train-model-select')?.value || 'randomForest';
  const steps = trainingStepsDef();
  const logEl = document.getElementById('training-log');
  const progressEl = document.getElementById('train-progress');
  const pctEl = document.getElementById('train-pct');

  for (let i = 0; i < steps.length; i++) {
    const stepEl = document.getElementById(`tstep-${i}`);
    const iconEl = document.getElementById(`tstep-icon-${i}`);
    const timeEl = document.getElementById(`tstep-time-${i}`);

    if (stepEl) stepEl.className = 'pipeline-step active';
    if (iconEl) { iconEl.className = 'step-icon spinner'; iconEl.textContent = '⟳'; }

    // Simulate step progress
    const stepMs = steps[i].duration;
    if (i === 3) { // Training step — show epoch progress
      for (let ep = 0; ep <= 50; ep++) {
        await sleep(stepMs / 50);
        const trainPct = Math.round(((i + ep/50) / steps.length) * 100);
        if (progressEl) progressEl.style.width = trainPct + '%';
        if (pctEl) pctEl.textContent = trainPct + '%';
        if (ep % 10 === 0 && logEl) {
          const loss = (1 - ep/50 * 0.6 + (Math.random()-0.5)*0.05).toFixed(4);
          const acc = (0.5 + ep/50 * 0.45 + (Math.random()-0.5)*0.02).toFixed(4);
          logEl.innerHTML += `<div class="train-log-line ${ep===50?'success':'info'}">Época ${ep}/50 — loss: ${loss} — acc: ${acc}</div>`;
          logEl.scrollTop = logEl.scrollHeight;
        }
      }
    } else {
      await sleep(stepMs);
      const pct = Math.round(((i+1) / steps.length) * 100);
      if (progressEl) progressEl.style.width = pct + '%';
      if (pctEl) pctEl.textContent = pct + '%';
      if (logEl) {
        const msgs = ['Verificando integridad de los datos...','Computando 12 características por sesión...','Cargando configuración de hiperparámetros...','','Calculando métricas de validación...','Evaluando sobre conjunto de prueba...','Modelo guardado (simulado)'];
        if (msgs[i]) logEl.innerHTML += `<div class="train-log-line success">[✓] ${msgs[i]}</div>`, logEl.scrollTop = logEl.scrollHeight;
      }
    }

    if (stepEl) stepEl.className = 'pipeline-step done';
    if (iconEl) { iconEl.className = 'step-icon done'; iconEl.textContent = '✓'; }
    if (timeEl) timeEl.textContent = (steps[i].duration/1000).toFixed(1) + 's';
  }

  // Compute and display results
  const metrics = Sim().computeModelMetrics(sessions, modelKey);
  if (metrics) {
    const models = Store().getState('models');
    models[modelKey].lastRun = new Date().toISOString();
    models[modelKey].metrics = metrics;
    Store().setState('models', models);
    Store().emit('ai:model:trained', { modelKey, metrics });

    const resultsEl = document.getElementById('train-results');
    if (resultsEl) { resultsEl.classList.remove('hidden'); }
    const cmEl = document.getElementById('train-cm');
    if (cmEl) Charts().ConfusionMatrix(cmEl, metrics);
    const metricsEl = document.getElementById('train-metrics-table');
    if (metricsEl) {
      const rows = [
        {name:'Precisión', val:metrics.precision, threshold:0.85},
        {name:'Sensibilidad', val:metrics.recall, threshold:0.80},
        {name:'F1', val:metrics.f1, threshold:0.82},
        {name:'FPR', val:metrics.fpr, threshold:0.10, invert:true},
      ];
      metricsEl.innerHTML = `<div>${rows.map(r => {
        const good = r.invert ? r.val <= r.threshold : r.val >= r.threshold;
        const cls = good ? 'good' : 'ok';
        return `<div class="metric-row">
          <span class="metric-name">${r.name}</span>
          <span class="metric-cell ${cls}">${r.val.toFixed(3)}</span>
          <span class="text-xs text-muted">objetivo: ${r.invert?'≤':'≥'} ${r.threshold}</span>
        </div>`;
      }).join('')}</div>`;
    }
  }

  isTraining = false;
  if (btn) btn.disabled = false;
  toast(`Entrenamiento simulado de ${modelKey} completado`, 'success');
}

/* ===== COMPARISON ===== */
function renderComparison(container) {
  const sessions = Store().getState('sessions') || [];
  const models = Store().getState('models') || {};

  const modelKeys = ['randomForest','isolationForest','cLstm'];
  const modelNames = { randomForest:'Random Forest', isolationForest:'Isolation Forest', cLstm:'C-LSTM' };
  const thresholds = { precision:0.85, recall:0.80, f1:0.82, fpr:0.10, detectionTime:500 };

  // Compute metrics from actual simulated predictions
  const metrics = {};
  modelKeys.forEach(k => {
    if (sessions.length > 0) {
      metrics[k] = Sim().computeModelMetrics(sessions, k);
      if (metrics[k]) metrics[k].detectionTime = models[k]?.metrics?.detectionTime || (k==='cLstm'?420:k==='isolationForest'?180:95);
    }
  });

  function cellClass(key, val, threshold) {
    if (val === null || val === undefined) return 'na';
    if (key === 'fpr' || key === 'detectionTime') return val <= threshold ? 'good' : val <= threshold*1.3 ? 'ok' : 'bad';
    return val >= threshold ? 'good' : val >= threshold*0.9 ? 'ok' : 'bad';
  }
  function cellVal(key, val) {
    if (val === null || val === undefined) return '—';
    if (key === 'detectionTime') return val + ' ms';
    return val.toFixed(3);
  }

  const metricRows = [
    {key:'precision', label:'Precisión', threshold:0.85, invert:false},
    {key:'recall', label:'Sensibilidad', threshold:0.80, invert:false},
    {key:'f1', label:'F1-Score', threshold:0.82, invert:false},
    {key:'fpr', label:'Tasa FP (FPR)', threshold:0.10, invert:true},
    {key:'detectionTime', label:'T. Detección (ms)', threshold:500, invert:true},
  ];

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">AI Engine</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Comparación</span></div>
        <h1 class="page-title">Comparación de Modelos</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="comparison-warning">
        VALORES ILUSTRATIVOS — Resultados pendientes de experimentación real con datos recolectados en el entorno físico
      </div>
      ${sessions.length === 0 ? '<div class="alert-box warning mb-5">No hay sesiones. Genere un experimento en LAB primero.</div>' : ''}
      <div class="card mb-6">
        <div class="card-title mb-4">Tabla comparativa de métricas</div>
        <div class="table-container">
          <table class="comparison-table">
            <thead><tr>
              <th>Métrica</th>
              ${modelKeys.map(k=>`<th class="model-col">${modelNames[k]}</th>`).join('')}
              <th>Criterio propuesto</th>
            </tr></thead>
            <tbody>
              ${metricRows.map(r => `<tr>
                <td class="metric-col">${r.label}</td>
                ${modelKeys.map(k => {
                  const val = metrics[k] ? (r.key==='detectionTime' ? metrics[k].detectionTime : metrics[k][r.key]) : null;
                  const cls = sessions.length > 0 ? cellClass(r.key, val, r.threshold) : 'na';
                  return `<td class="value-col"><span class="metric-cell ${cls}">${cellVal(r.key, val)}</span></td>`;
                }).join('')}
                <td class="text-xs text-muted">${r.invert?'≤':'≥'} ${r.threshold}${r.key==='detectionTime'?' ms':''}</td>
              </tr>`).join('')}
              <tr class="threshold-row"><td colspan="5" class="text-xs text-muted" style="padding:6px 16px">
                Verde: cumple criterio propuesto · Naranja: cercano · Rojo: no cumple · Valores calculados sobre predicciones sintéticas
              </td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="confusion-matrices">
        ${modelKeys.map(k => {
          const m = metrics[k];
          return `<div class="confusion-matrix">
            <div class="confusion-matrix-title">${modelNames[k]}</div>
            ${m ? Charts().ConfusionMatrix.toString() : '<div class="text-muted text-xs text-center">Sin datos</div>'}
            <div id="cm-${k}"></div>
          </div>`;
        }).join('')}
      </div>

      <div class="card mt-6">
        <div class="card-title mb-4">Perfil de modelos — Radar</div>
        <div class="flex justify-center" id="radar-chart"></div>
        <div class="chart-legend justify-center mt-3">
          ${modelKeys.map((k,i) => `<div class="legend-item"><div class="legend-dot" style="background:${['#3b82f6','#14b8a6','#8b5cf6'][i]}"></div>${modelNames[k]}</div>`).join('')}
        </div>
      </div>
    </div>`;

  // Render confusion matrices and radar
  setTimeout(() => {
    modelKeys.forEach(k => {
      const m = metrics[k];
      const el = document.getElementById(`cm-${k}`);
      if (el && m) Charts().ConfusionMatrix(el, m);
    });
    const radarEl = document.getElementById('radar-chart');
    if (radarEl && sessions.length > 0) {
      const labels = ['Precisión','Sensibilidad','F1','1-FPR','Velocidad'];
      const series = modelKeys.map((k,i) => {
        const m = metrics[k];
        return {
          values: m ? [m.precision, m.recall, m.f1, 1-m.fpr, 1-m.detectionTime/1000] : [0.5,0.5,0.5,0.5,0.5],
          color: ['#3b82f6','#14b8a6','#8b5cf6'][i],
        };
      });
      Charts().RadarChart(radarEl, [], { size:260, labels, series });
    }
  }, 50);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* SVG ILLUSTRATIONS */
function randomForestSVG() {
  return `<svg width="160" height="160" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
    ${[20,55,100].map((x,i) => `
      <polygon points="${x},${130-i*5} ${x-18+i*2},${90-i*10} ${x+18-i*2},${90-i*10}" fill="${['#1d4ed8','#2563eb','#3b82f6'][i]}" opacity="0.8"/>
      <rect x="${x-6+i}" y="${130-i*5}" width="${12-i*2}" height="${15-i*3}" fill="${['#1e3a8a','#1d4ed8','#2563eb'][i]}"/>
    `).join('')}
    <text x="80" y="155" font-size="10" fill="#94a3b8" text-anchor="middle">N=100 árboles</text>
  </svg>`;
}

function isolationForestSVG() {
  const pts = [[30,50],[60,30],[90,70],[120,40],[50,110],[100,90],[140,60],[70,130]];
  const anomaly = [[25,120],[135,25]];
  return `<svg width="160" height="160" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
    ${pts.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#3b82f6" opacity="0.7"/>`).join('')}
    ${anomaly.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ef4444" opacity="0.9"/><circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#ef4444" stroke-width="1" stroke-dasharray="3 2" opacity="0.5"/>`).join('')}
    <line x1="10" y1="80" x2="150" y2="80" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.4"/>
    <line x1="80" y1="10" x2="80" y2="150" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.4"/>
    <text x="80" y="155" font-size="9" fill="#94a3b8" text-anchor="middle">Anomalías (rojo)</text>
  </svg>`;
}

function clstmSVG() {
  const layers = [{label:'Conv1D', y:20, color:'#8b5cf6'},{label:'MaxPool', y:55, color:'#7c3aed'},{label:'LSTM', y:90, color:'#6d28d9'},{label:'Dense', y:125, color:'#5b21b6'}];
  return `<svg width="160" height="160" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
    ${layers.map(l => `
      <rect x="20" y="${l.y}" width="120" height="24" rx="4" fill="${l.color}" opacity="0.8"/>
      <text x="80" y="${l.y+16}" font-size="10" fill="white" text-anchor="middle" font-weight="600">${l.label}</text>
    `).join('')}
    ${[0,1,2].map(i => `<line x1="80" y1="${44+i*35}" x2="80" y2="${55+i*35}" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arr)"/>`).join('')}
    <text x="80" y="156" font-size="9" fill="#94a3b8" text-anchor="middle">Conv1D → LSTM → Dense</text>
  </svg>`;
}

window.NPS.AI = {
  renderFeatures, renderModels, renderTraining, renderComparison,
  switchModelTab, updateModelParam, startTraining,
};

})();
