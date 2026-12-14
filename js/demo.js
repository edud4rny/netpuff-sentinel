/* ===== NETPUFF SENTINEL — GUIDED DEMO ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Router = () => window.NPS.Router;

let demoActive = false;
let demoPaused = false;
let demoStep = 0;
let demoTimer = null;
let demoOverlay = null;

const DEMO_STEPS = [
  {
    title:'Bienvenido al ecosistema NetPuff Sentinel',
    desc:'Este prototipo integra cuatro sistemas: Nexora ERP, NetPuff LAB, NetPuff AI Engine y NetPuff Sentinel. Sistema de detección de tráfico artificial mediante Machine Learning — Universidad Andina del Cusco, 2026.',
    route:'portal',
    duration:7000,
  },
  {
    title:'Nexora ERP — Dashboard ejecutivo',
    desc:'El ERP empresarial muestra métricas de ventas, pedidos, clientes y estadísticas del portal web. Los datos de tráfico web serán analizados por NetPuff Sentinel.',
    route:'erp',
    duration:7000,
  },
  {
    title:'Tienda Nexora — Portal comercial',
    desc:'Los visitantes navegan por el catálogo, agregan productos al carrito y realizan pedidos. Cada interacción genera eventos sintéticos de navegación que serán procesados.',
    route:'erp/store',
    duration:7000,
    action: () => { setTimeout(() => window.NPS.ERP?.openCart?.(), 2000); },
  },
  {
    title:'Generando un pedido ficticio',
    desc:'Al realizar un pedido, se registra un evento de sesión de usuario. Este tipo de interacciones caracteriza la navegación humana simulada frente a las sesiones artificiales.',
    route:'erp/store',
    duration:7000,
  },
  {
    title:'NetPuff LAB — Topología experimental',
    desc:'La red experimental incluye un servidor Apache (VM1), un agente Selenium para navegación simulada (VM2) y generadores de tráfico artificial JMeter, Scrapy y curl (VM3). Las animaciones ilustran el flujo de solicitudes HTTP sintéticas.',
    route:'lab/topology',
    duration:9000,
  },
  {
    title:'Generación de tráfico sintético',
    desc:'Se configuran 1,000 sesiones: 500 de navegación humana simulada y 500 de tráfico artificial. El experimento usa una semilla reproducible (42) para garantizar consistencia en los resultados.',
    route:'lab/experiments',
    duration:7000,
  },
  {
    title:'Visor de registros HTTP',
    desc:'Los registros sintéticos son compatibles conceptualmente con el formato Apache Combined Log. Se pueden filtrar por método HTTP, código de respuesta y buscar por IP o ruta.',
    route:'lab/logs',
    duration:7000,
  },
  {
    title:'AI Engine — 12 indicadores de sesión',
    desc:'Se extraen 12 características por sesión agrupadas en tres dimensiones: temporal (frecuencia, intervalos, entropía), navegacional (profundidad, diversidad) y estadística (tamaño de respuesta, User-Agent).',
    route:'ai/features',
    duration:9000,
  },
  {
    title:'Entrenamiento simulado de modelo',
    desc:'El flujo de entrenamiento ilustra las etapas: preparación, extracción de características, configuración, entrenamiento (simulado), validación y evaluación. No se entrena un modelo real.',
    route:'ai/training',
    duration:8000,
    action: () => { setTimeout(() => window.NPS.AI?.startTraining?.(), 500); },
  },
  {
    title:'NetPuff Sentinel — Monitor principal',
    desc:'El centro de monitoreo muestra sesiones analizadas, proporción de tráfico artificial, alertas y gráficos de distribución temporal y por ruta.',
    route:'sentinel/monitor',
    duration:7000,
  },
  {
    title:'Iniciando análisis de detección',
    desc:'El motor de detección procesa por lotes las sesiones: carga registros, extrae características, ejecuta inferencia ilustrativa y clasifica cada sesión.',
    route:'sentinel/detection',
    duration:12000,
    action: () => { setTimeout(() => window.NPS.Sentinel?.startAnalysis?.(), 500); },
  },
  {
    title:'Comparación de modelos',
    desc:'Random Forest, Isolation Forest y C-LSTM son comparados en precisión, sensibilidad, F1, tasa de falsos positivos y tiempo de detección. Los criterios propuestos son: Precisión ≥ 0.85, Sensibilidad ≥ 0.80, F1 ≥ 0.82.',
    route:'ai/comparison',
    duration:9000,
  },
  {
    title:'Centro de alertas',
    desc:'Las alertas se generan automáticamente según los umbrales configurados. Los niveles son: CRÍTICA (>70%), ALTA (>50%), MEDIA (>30%) y BAJA. Las alertas son informativas; no hay bloqueo automático.',
    route:'sentinel/alerts',
    duration:7000,
  },
  {
    title:'Exportación de reportes',
    desc:'Los datos sintéticos pueden exportarse en formato CSV y JSON. Los reportes identifican claramente que contienen datos de demostración. Fin de la demo guiada.',
    route:'sentinel/reports',
    duration:7000,
    action: () => { setTimeout(() => { window.NPS.App?.toast('Demo completada. Los datos pueden exportarse para análisis.','success'); }, 2000); },
  },
];

function launchDemo() {
  if (demoActive) return;
  demoActive = true;
  demoPaused = false;
  demoStep = 0;

  demoOverlay = document.createElement('div');
  demoOverlay.id = 'demo-overlay';
  demoOverlay.innerHTML = `
    <div class="demo-backdrop"></div>
    <div class="demo-panel">
      <div class="demo-header">
        <div class="demo-logo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          NetPuff Sentinel — DEMO GUIADA
        </div>
        <div class="demo-step-indicator">Paso <span id="demo-step-num">1</span> / ${DEMO_STEPS.length}</div>
      </div>
      <div class="demo-progress-bar"><div id="demo-prog-fill" style="width:0%"></div></div>
      <div class="demo-content">
        <div class="demo-step-title" id="demo-step-title">Cargando...</div>
        <div class="demo-step-desc" id="demo-step-desc"></div>
      </div>
      <div class="demo-controls">
        <button class="demo-ctrl-btn" onclick="NPS.Demo.prev()" title="Anterior">⏮</button>
        <button class="demo-ctrl-btn" id="demo-pause-btn" onclick="NPS.Demo.togglePause()" title="Pausar">⏸</button>
        <button class="demo-ctrl-btn" onclick="NPS.Demo.next()" title="Siguiente">⏭</button>
        <div class="demo-timer-bar"><div id="demo-timer-fill"></div></div>
        <button class="demo-ctrl-btn demo-exit" onclick="NPS.Demo.exit()" title="Salir">✕ Salir</button>
      </div>
    </div>`;
  document.body.appendChild(demoOverlay);

  // Try fullscreen
  try { document.documentElement.requestFullscreen?.(); } catch(e) {}

  renderDemoStep();
}

function renderDemoStep() {
  const step = DEMO_STEPS[demoStep];
  if (!step) { exit(); return; }

  const titleEl = document.getElementById('demo-step-title');
  const descEl = document.getElementById('demo-step-desc');
  const stepNumEl = document.getElementById('demo-step-num');
  const progFill = document.getElementById('demo-prog-fill');

  if (titleEl) titleEl.textContent = step.title;
  if (descEl) descEl.textContent = step.desc;
  if (stepNumEl) stepNumEl.textContent = demoStep + 1;
  if (progFill) progFill.style.width = ((demoStep + 1) / DEMO_STEPS.length * 100) + '%';

  // Navigate
  Router().navigate(step.route);

  // Run step action
  if (step.action) step.action();

  // Animate timer bar
  startTimer(step.duration);
}

function startTimer(duration) {
  clearTimeout(demoTimer);
  const timerFill = document.getElementById('demo-timer-fill');
  if (timerFill) {
    timerFill.style.transition = 'none';
    timerFill.style.width = '0%';
    setTimeout(() => {
      timerFill.style.transition = `width ${duration}ms linear`;
      timerFill.style.width = '100%';
    }, 50);
  }
  if (!demoPaused) {
    demoTimer = setTimeout(() => { next(); }, duration);
  }
}

function next() {
  if (demoStep < DEMO_STEPS.length - 1) {
    demoStep++;
    renderDemoStep();
  } else {
    exit();
  }
}

function prev() {
  if (demoStep > 0) {
    clearTimeout(demoTimer);
    demoStep--;
    renderDemoStep();
  }
}

function togglePause() {
  demoPaused = !demoPaused;
  const btn = document.getElementById('demo-pause-btn');
  if (btn) btn.textContent = demoPaused ? '▶' : '⏸';
  const timerFill = document.getElementById('demo-timer-fill');

  if (demoPaused) {
    clearTimeout(demoTimer);
    if (timerFill) {
      const computedWidth = timerFill.offsetWidth / timerFill.parentElement.offsetWidth * 100;
      timerFill.style.transition = 'none';
      timerFill.style.width = computedWidth + '%';
    }
  } else {
    // Resume — restart timer from beginning for simplicity
    renderDemoStep();
  }
}

function exit() {
  clearTimeout(demoTimer);
  demoActive = false;
  demoPaused = false;
  demoStep = 0;
  if (demoOverlay) { demoOverlay.remove(); demoOverlay = null; }
  try { document.exitFullscreen?.(); } catch(e) {}
  window.NPS.App?.toast('Demo guiada finalizada', 'info');
}

// Inject demo CSS
const demoCSS = `
#demo-overlay {
  position: fixed; inset: 0; z-index: var(--z-demo);
  display: flex; align-items: flex-end; justify-content: center;
  pointer-events: none;
}
.demo-backdrop {
  position: absolute; inset: 0;
  background: transparent;
  pointer-events: none;
}
.demo-panel {
  position: relative;
  background: rgba(10, 22, 40, 0.97);
  border: 1px solid rgba(37, 99, 235, 0.3);
  border-bottom: none;
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -4px 40px rgba(37, 99, 235, 0.2);
  width: 100%;
  max-width: 900px;
  pointer-events: auto;
  backdrop-filter: blur(16px);
  overflow: hidden;
}
.demo-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 20px;
  background: rgba(37, 99, 235, 0.15);
  border-bottom: 1px solid rgba(37, 99, 235, 0.2);
}
.demo-logo {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 700; color: white; letter-spacing: 0.05em;
}
.demo-step-indicator { font-size: 11px; color: rgba(255,255,255,0.5); }
.demo-progress-bar { height: 2px; background: rgba(255,255,255,0.1); }
#demo-prog-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #14b8a6); transition: width 0.4s ease; }
.demo-content { padding: 20px 24px; }
.demo-step-title { font-size: 15px; font-weight: 700; color: white; margin-bottom: 8px; }
.demo-step-desc { font-size: 13px; color: rgba(255,255,255,0.65); line-height: 1.6; }
.demo-controls {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid rgba(255,255,255,0.08);
}
.demo-ctrl-btn {
  padding: 6px 14px; border-radius: 6px; font-size: 13px;
  background: rgba(255,255,255,0.08); color: white;
  cursor: pointer; border: 1px solid rgba(255,255,255,0.1);
  transition: all 0.2s;
}
.demo-ctrl-btn:hover { background: rgba(255,255,255,0.15); }
.demo-exit { margin-left: auto; color: rgba(255,255,255,0.6); }
.demo-timer-bar { flex: 1; height: 3px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; margin: 0 4px; }
#demo-timer-fill { height: 100%; background: rgba(37,99,235,0.6); border-radius: 999px; }
`;

const style = document.createElement('style');
style.textContent = demoCSS;
document.head.appendChild(style);

window.NPS.Demo = { launchDemo, next, prev, togglePause, exit };

})();
